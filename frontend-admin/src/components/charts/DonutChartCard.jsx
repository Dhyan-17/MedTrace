import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { getColorValue } from '../../constants/colors';

export default function DonutChartCard({ title, data, centerLabel, centerValue, footer = null, children = null }) {
  return (
    <div className="card flex flex-col h-80 justify-between">
      <div>
        <h3 className="text-sm font-medium text-ink mb-2">{title}</h3>
      </div>
      <div className="flex-1 min-h-0 relative">
        {centerLabel && centerValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[-20px]">
            <span className="text-2xl font-medium text-ink">{centerValue}</span>
            <span className="text-xs text-text-secondary">{centerLabel}</span>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={getColorValue(entry.colorToken)}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E2E4DE',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', color: '#5B635F' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {(footer || children) && (
        <div className="mt-2 text-center">
          {footer || children}
        </div>
      )}
    </div>
  );
}
