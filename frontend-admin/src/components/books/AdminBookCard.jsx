import React from 'react';
import { BookOpen, Download, Eye } from 'lucide-react';
import Badge from '../ui/Badge';
import ActionsMenu from '../ui/ActionsMenu';

export default function AdminBookCard({ book, onClick, actions }) {
  return (
    <div
      onClick={onClick}
      className="bg-surface rounded-xl border border-border p-4 relative cursor-pointer hover:shadow-md transition-shadow duration-200"
    >
      {/* Cover Block placeholder */}
      <div className={`w-full h-28 rounded-md bg-${book.degree === 'all' ? 'neutral' : book.degree}-bg flex items-center justify-center mb-3`}>
        <BookOpen size={24} className={book.degree === 'all' ? 'text-neutral' : `text-${book.degree}`} />
      </div>

      {/* Badges */}
      <div className="flex items-center gap-1.5 mb-1.5">
        <Badge
          tone={book.degree === 'all' ? 'neutral' : book.degree}
          label={book.degree === 'all' ? 'All Degrees' : book.degree.toUpperCase()}
        />
        <span className="inline-block text-[10px] border border-border rounded-full px-2 py-0.5 text-text-secondary font-medium uppercase tracking-wider bg-paper/50">
          {book.type}
        </span>
      </div>

      {/* Book Title */}
      <p className="text-sm font-medium text-ink leading-snug line-clamp-2 mb-3 h-10">
        {book.title}
      </p>

      {/* Stat Bar */}
      <div className="flex items-center justify-between text-xs text-text-secondary pt-2 border-t border-border/40">
        <span className="flex items-center gap-1">
          <Download size={12} className="text-text-muted" /> {book.downloads}
        </span>
        <span className="flex items-center gap-1">
          <Eye size={12} className="text-text-muted" /> {book.views}
        </span>
        <Badge
          tone={book.status === 'active' ? 'success' : 'neutral'}
          label={book.status === 'active' ? 'Active' : 'Archived'}
        />
      </div>

      {/* Actions Kebab Menu */}
      <div
        className="absolute top-3 right-3 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <ActionsMenu actions={actions} />
      </div>
    </div>
  );
}
