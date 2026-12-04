import { invoke, isTauri } from '@tauri-apps/api/core';
import type { NexoData } from '../types/note';
import { createEmptyData, sanitizeData } from './data';

const LOCAL_KEY = 'nexo.data';

/** Throws when the stored data cannot be read, so the caller never overwrites it. */
export async function loadData(): Promise<NexoData> {
  if (isTauri()) {
    const raw = await invoke<string>('load_data');
    return sanitizeData(JSON.parse(raw));
  }
  const stored = window.localStorage.getItem(LOCAL_KEY);
  return stored ? sanitizeData(JSON.parse(stored)) : createEmptyData();
}

export async function saveData(data: NexoData): Promise<void> {
  const json = JSON.stringify(data);
  if (isTauri()) {
    await invoke('save_data', { json });
    return;
  }
  window.localStorage.setItem(LOCAL_KEY, json);
}
