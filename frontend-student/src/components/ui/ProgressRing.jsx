import React from 'react';

const COLOR_MAP = {
  brand: '#1B7A4D',
  teal: '#0F6E56',
  violet: '#534AB7',
};

export default function ProgressRing({
  value,
  max = 100,
  size = 80,
  strokeWidth = 8,
  colorToken = 'brand',
  label = null,
  sublabel = null,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const strokeColor = COLOR_MAP[colorToken] || COLOR_MAP.brand;

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E7E8E3"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress fill */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-sm font-medium text-ink">
            {label !== null ? label : `${Math.round(value)}%`}
          </span>
          {sublabel && (
            <span className="text-[10px] text-text-secondary mt-0.5">{sublabel}</span>
          )}
        </div>
      </div>
    </div>
  );
}
