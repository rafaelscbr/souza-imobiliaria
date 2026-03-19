import { Menu } from 'lucide-react';
import { formatDateLong } from '../../utils/date';

export default function Header({ onMenuClick }) {
  return (
    <header className="h-14 bg-bg-secondary border-b border-border flex items-center justify-between px-5">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-text-secondary hover:text-text-primary"
      >
        <Menu size={22} />
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-4">
        <span className="text-sm text-text-secondary">
          📅 {formatDateLong(new Date())}
        </span>
      </div>
    </header>
  );
}
