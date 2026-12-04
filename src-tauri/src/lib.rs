use std::fs::{self, File};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::Manager;

const EMPTY_DATA: &str = r#"{"version":1,"notes":[]}"#;

/// `%APPDATA%\Nexo\data.json`, or `NEXO_DATA_PATH` when set.
fn data_path() -> PathBuf {
    if let Some(custom) = std::env::var_os("NEXO_DATA_PATH") {
        return PathBuf::from(custom);
    }
    let base = std::env::var_os("APPDATA")
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".config")))
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("Nexo").join("data.json")
}

fn timestamp_millis() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}

/// Reads the data file. A missing file gives empty data; an unreadable JSON
/// file is moved aside to `data.corrupt-<ms>.json` so nothing is lost.
pub fn load_from(path: &Path) -> Result<String, String> {
    let raw = match fs::read_to_string(path) {
        Ok(raw) => raw,
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(EMPTY_DATA.to_string()),
        Err(e) => return Err(format!("Gagal membaca {}: {e}", path.display())),
    };
    if serde_json::from_str::<serde_json::Value>(&raw).is_ok() {
        return Ok(raw);
    }
    let backup = path.with_file_name(format!("data.corrupt-{}.json", timestamp_millis()));
    fs::rename(path, &backup).map_err(|e| format!("Gagal mencadangkan data rusak: {e}"))?;
    Ok(EMPTY_DATA.to_string())
}

/// Writes the data file atomically: temp file, fsync, then rename over the old one.
pub fn save_to(path: &Path, json: &str) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(json).map_err(|e| format!("Data tidak valid: {e}"))?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let tmp = path.with_extension("json.tmp");
    let written = File::create(&tmp).and_then(|mut file| {
        file.write_all(json.as_bytes())?;
        file.sync_all()
    });
    if let Err(e) = written {
        let _ = fs::remove_file(&tmp);
        return Err(e.to_string());
    }
    fs::rename(&tmp, path).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        e.to_string()
    })
}

#[tauri::command]
fn load_data() -> Result<String, String> {
    load_from(&data_path())
}

#[tauri::command]
fn save_data(json: String) -> Result<(), String> {
    save_to(&data_path(), &json)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .invoke_handler(tauri::generate_handler![load_data, save_data])
        .run(tauri::generate_context!())
        .expect("Nexo gagal dijalankan");
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("nexo-test-{name}-{}", timestamp_millis()));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn missing_file_gives_empty_data() {
        let dir = temp_dir("missing");
        let data = load_from(&dir.join("data.json")).unwrap();
        assert_eq!(data, EMPTY_DATA);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn save_then_load_round_trips() {
        let dir = temp_dir("roundtrip");
        let path = dir.join("nested").join("data.json");
        let json = r#"{"version":1,"notes":[{"id":"a","title":"Halo"}]}"#;
        save_to(&path, json).unwrap();
        assert_eq!(load_from(&path).unwrap(), json);
        assert!(!path.with_extension("json.tmp").exists());
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn invalid_json_is_rejected_and_old_file_kept() {
        let dir = temp_dir("reject");
        let path = dir.join("data.json");
        save_to(&path, EMPTY_DATA).unwrap();
        assert!(save_to(&path, "{not json").is_err());
        assert_eq!(fs::read_to_string(&path).unwrap(), EMPTY_DATA);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn corrupt_file_is_backed_up() {
        let dir = temp_dir("corrupt");
        let path = dir.join("data.json");
        fs::write(&path, "{broken").unwrap();
        assert_eq!(load_from(&path).unwrap(), EMPTY_DATA);
        assert!(!path.exists());
        let backups: Vec<_> = fs::read_dir(&dir)
            .unwrap()
            .filter_map(|e| e.ok())
            .filter(|e| e.file_name().to_string_lossy().starts_with("data.corrupt-"))
            .collect();
        assert_eq!(backups.len(), 1);
        fs::remove_dir_all(dir).unwrap();
    }
}
