import React from 'react';
import { FlaskConical, FileCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AccessModeBanner() {
  const { student } = useAuth();
  const isPractice = student.caseLogAccessMode === 'practice';

  return (
    <div className={`rounded-xl p-4 mb-4 flex items-start gap-3 border shadow-sm ${
      isPractice 
        ? 'bg-violet-bg border-violet/10' 
        : 'bg-teal-bg border-teal/10'
    }`}>
      <div className="mt-0.5 shrink-0">
        {isPractice ? (
          <FlaskConical size={18} className="text-violet" />
        ) : (
          <FileCheck size={18} className="text-teal" />
        )}
      </div>
      <div>
        <p className={`text-sm font-medium ${isPractice ? 'text-violet' : 'text-teal'}`}>
          {isPractice ? 'Practice Mode' : 'Real Case Log'} — Semester {student.currentSemester}
        </p>
        <p className="text-xs text-text-secondary mt-1">
          {isPractice
            ? 'Cases you log now are for practice and skill-building. They will not count toward your official clinical case log.'
            : 'Cases you log now count toward your official clinical case log requirements.'}
        </p>
      </div>
    </div>
  );
}
