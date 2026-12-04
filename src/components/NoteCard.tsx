import type { Note } from '../types/note';
import { checklistProgress } from '../lib/notes';
import { formatRelative } from '../lib/time';

interface NoteCardProps {
  note: Note;
  active: boolean;
  now: Date;
  onOpen: () => void;
}

export function NoteCard({ note, active, now, onOpen }: NoteCardProps) {
  const { done, total } = checklistProgress(note);
  const snippet = note.body.trim().replace(/\s+/g, ' ');

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={active ? 'true' : undefined}
      className={`note-card nexo-transition relative w-full rounded-xl border px-4 py-3.5 text-left ${
        active ? 'is-active border-accent bg-accent-tint/40' : 'border-line bg-bg hover:border-accent-soft/60 hover:bg-hover'
      }`}
    >
      <span className={`block truncate pr-4 text-[14px] font-semibold ${note.title.trim() ? 'text-ink' : 'text-muted'}`}>
        {note.title.trim() || 'Tanpa judul'}
      </span>

      {snippet && <span className="mt-1 line-clamp-2 text-[13px] leading-[1.45] text-muted">{snippet}</span>}

      <span className="mt-3 flex items-center gap-3 text-[12px] text-muted">
        {total > 0 && <Progress done={done} total={total} />}
        {note.tags.length > 0 && (
          <span className="flex min-w-0 gap-1.5 overflow-hidden">
            {note.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="truncate rounded-md bg-accent-tint px-1.5 py-px text-[11.5px] text-accent-deep">
                {tag}
              </span>
            ))}
            {note.tags.length > 3 && <span className="shrink-0">+{note.tags.length - 3}</span>}
          </span>
        )}
        <span className="ml-auto shrink-0">{formatRelative(note.updatedAt, now)}</span>
      </span>
    </button>
  );
}

function Progress({ done, total }: { done: number; total: number }) {
  const complete = done === total;
  return (
    <span className="flex shrink-0 items-center gap-1.5" aria-label={`${done} dari ${total} item selesai`}>
      <span className="h-1 w-8 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <span
          className={`block h-full rounded-full ${complete ? 'bg-accent' : 'bg-accent-soft'}`}
          style={{ width: `${(done / total) * 100}%` }}
        />
      </span>
      <span className={`tabular-nums ${complete ? 'text-accent-strong' : ''}`} aria-hidden="true">
        {done}/{total}
      </span>
    </span>
  );
}
