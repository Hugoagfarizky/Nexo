import { Hash, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TagCount } from '../lib/tags';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  total: number;
  tags: TagCount[];
  activeTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onCreate: () => void;
}

export function Sidebar({ total, tags, activeTag, onSelectTag, onCreate }: SidebarProps) {
  return (
    <nav aria-label="Navigasi" className="flex w-[216px] shrink-0 flex-col bg-sidebar px-3 pt-5 pb-4">
      <div className="px-2 pb-6">
        <BrandLogo />
      </div>

      <button
        type="button"
        onClick={onCreate}
        className="nexo-transition flex h-9 items-center gap-2 rounded-lg bg-accent-strong px-3 text-[13px] font-semibold text-white hover:bg-accent-deep"
      >
        <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
        Catatan baru
        <kbd className="ml-auto font-sans text-[11px] font-normal text-white/75">Ctrl N</kbd>
      </button>

      <ul className="mt-5">
        <li>
          <NavItem active={activeTag === null} count={total} onClick={() => onSelectTag(null)}>
            Semua
          </NavItem>
        </li>
      </ul>

      {tags.length > 0 && (
        <>
          <h2 className="mt-6 px-3 pb-1.5 text-[12px] font-semibold text-muted">Tag</h2>
          <ul className="nexo-scroll -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
            {tags.map((tag) => (
              <li key={tag.name}>
                <NavItem active={activeTag === tag.name} count={tag.count} onClick={() => onSelectTag(tag.name)}>
                  <Hash size={14} className="shrink-0 opacity-60" aria-hidden="true" />
                  <span className="truncate">{tag.name}</span>
                </NavItem>
              </li>
            ))}
          </ul>
        </>
      )}
    </nav>
  );
}

interface NavItemProps {
  active: boolean;
  count: number;
  onClick: () => void;
  children: ReactNode;
}

function NavItem({ active, count, onClick, children }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`nexo-transition flex h-8 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] ${
        active ? 'bg-accent-tint font-semibold text-accent-deep' : 'text-ink hover:bg-hover'
      }`}
    >
      {children}
      <span className={`ml-auto text-[12px] tabular-nums ${active ? 'text-accent-strong' : 'text-muted'}`}>
        {count}
      </span>
    </button>
  );
}
