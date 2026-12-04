export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  title: string;
  /** Plain text. */
  body: string;
  /** In creation order. */
  checklist: ChecklistItem[];
  /** Normalized: trimmed, lower case, no duplicates. */
  tags: string[];
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601; the list is sorted by this, newest first. */
  updatedAt: string;
}

export interface NexoData {
  version: 1;
  notes: Note[];
}
