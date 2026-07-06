import React, { useState, useMemo } from 'react';
import LineChartCard from '../components/charts/LineChartCard';
import BarChartCard from '../components/charts/BarChartCard';
import Dropdown from '../components/ui/Dropdown';
import AreasToImproveCard from '../components/analytics/AreasToImproveCard';
import { scoreTrendData, performanceBySystem } from '../mock/mockAnalytics';
import { getAreasToImprove } from '../utils/analyticsHelpers';

export default function Analytics() {
  const [scoreMetric, setScoreMetric] = useState('Practice Score');
  const [perfRange, setPerfRange] = useState('This Week');

  // Dynamically configure active line based on dropdown metric choice
  const activeLines = useMemo(() => {
    if (scoreMetric === 'Practice Score') {
      return [{ dataKey: 'practiceScore', colorToken: 'brand', label: 'Practice Score' }];
    }
    return [{ dataKey: 'caseCompletion', colorToken: 'teal', label: 'Case Completion' }];
  }, [scoreMetric]);

  // Compute areas to improve: derive lowest anatomical scores + include Time Management
  const improvementItems = useMemo(() => {
    const derived = getAreasToImprove(performanceBySystem, 2);
    return [
      ...derived,
      { system: 'Time Management', score: 55 }, // Curated study-habit metric, separate from body systems
    ];
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-medium text-ink">Analytics</h1>
        <p className="text-sm text-text-secondary mt-1">
          Track your performance and identify areas to improve.
        </p>
      </div>

      {/* Grid panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Line Chart */}
        <LineChartCard
          title="Score Trend"
          data={scoreTrendData}
          xKey="date"
          lines={activeLines}
          headerAction={
            <Dropdown
              compact
              options={['Practice Score', 'Case Completion']}
              value={scoreMetric}
              onChange={setScoreMetric}
            />
          }
        />

        {/* Bar Chart */}
        <BarChartCard
          title="Performance by System"
          data={performanceBySystem}
          xKey="system"
          bars={[{ dataKey: 'score', colorToken: 'teal', label: 'Score' }]}
          headerAction={
            <Dropdown
              compact
              options={['This Week', 'This Month']}
              value={perfRange}
              onChange={setPerfRange}
            />
          }
        />

        {/* Areas to Improve progress card */}
        <AreasToImproveCard items={improvementItems} />
      </div>
    </div>
  );
}
