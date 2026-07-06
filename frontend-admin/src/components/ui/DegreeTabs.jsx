import React from 'react';
import { useDegree } from '../../context/DegreeContext';
import { DEGREES, DEGREE_LABELS } from '../../constants/degrees';

export default function DegreeTabs({ activeDegree, onChange, includeAllOption = false }) {
  // Let context resolve default if not provided
  let context = null;
  try {
    context = useDegree();
  } catch (e) {
    // context not available, ignore
  }

  const currentDegree = activeDegree !== undefined ? activeDegree : (context ? context.degree : 'mbbs');
  const handleDegreeChange = onChange !== undefined ? onChange : (context ? context.setDegree : () => {});

  const options = [...Object.values(DEGREES)];
  if (includeAllOption) {
    options.push('all');
  }

  const labels = {
    ...DEGREE_LABELS,
    all: 'All Degrees'
  };

  return (
    <div className="inline-flex p-1 bg-paper border border-border rounded-md gap-1">
      {options.map((deg) => (
        <button
          key={deg}
          onClick={() => handleDegreeChange(deg)}
          className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
            currentDegree === deg
              ? 'bg-ink text-white shadow-sm'
              : 'text-text-secondary hover:text-ink'
          }`}
        >
          {labels[deg]}
        </button>
      ))}
    </div>
  );
}
