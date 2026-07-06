import React from 'react';
import { Unlock, FileCheck, BookOpen, Clock, FileText } from 'lucide-react';

const iconMap = {
  Unlock: Unlock,
  FileCheck: FileCheck,
  BookPlus: BookOpen,
  Clock: Clock,
  FilePlus: FileText,
};

export default function ActivityFeed({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const IconComponent = iconMap[item.icon] || FileText;
        return (
          <div key={item.id} className="flex gap-3 text-sm">
            <div className="p-1.5 h-8 w-8 rounded-md bg-paper border border-border text-text-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
              <IconComponent size={14} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-ink leading-tight">{item.text}</span>
              <span className="text-[10px] text-text-secondary mt-1">{item.timestamp}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
