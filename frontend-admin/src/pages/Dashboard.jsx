import React, { useState } from 'react';
import { useToast } from '../components/ui/Toast';
import StatCard from '../components/ui/StatCard';
import DateRangePicker from '../components/ui/DateRangePicker';
import DegreeSummaryCard from '../components/ui/DegreeSummaryCard';
import ActivityFeed from '../components/ui/ActivityFeed';
import CooldownsList from '../components/ui/CooldownsList';
import LeaderboardList from '../components/ui/LeaderboardList';
import LineChartCard from '../components/charts/LineChartCard';
import BarChartCard from '../components/charts/BarChartCard';
import DonutChartCard from '../components/charts/DonutChartCard';

import { mockStudents } from '../mock/mockStudents';
import { mockActivity } from '../mock/mockActivity';
import { mockCooldowns } from '../mock/mockCooldowns';
import { mockLeaderboard } from '../mock/mockLeaderboard';
import {
  caseLogsByType,
  studentsBySemesterDegree,
  caseLogsTrend,
  avgCaseLogsPerStudent
} from '../mock/mockAnalytics';

import { getDashboardTotals, getDegreeSummary, getNewSignupsThisWeek } from '../utils/dashboardStats';
import { Users, Activity, FileText, UserPlus, TrendingUp, Download } from 'lucide-react';

export default function Dashboard() {
  const { showToast } = useToast();
  const [dateRange, setDateRange] = useState('May 26 – Jun 4, 2026');

  // Derive top stats
  const { totalStudents, activeStudents, totalCaseLogs } = getDashboardTotals(mockStudents);
  const newSignupsThisWeek = getNewSignupsThisWeek(mockStudents);

  // Derive degree summaries
  const mbbsSum = getDegreeSummary(mockStudents, 'mbbs');
  const bamsSum = getDegreeSummary(mockStudents, 'bams');
  const bhmsSum = getDegreeSummary(mockStudents, 'bhms');

  // Case logs by type Donut chart data
  const donutTypeData = caseLogsByType;
  const donutTypeTotal = donutTypeData.reduce((sum, item) => sum + item.value, 0);

  // Engagement Donut chart data
  const engagementData = [
    { name: 'Active', value: activeStudents, colorToken: 'teal' },
    { name: 'Inactive', value: totalStudents - activeStudents, colorToken: 'neutral' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-ink">Dashboard</h1>
          <p className="text-sm text-text-secondary mt-1">Overview of platform activity across all degrees</p>
        </div>
        <div className="flex items-center gap-3">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <button
            className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-paper transition-colors"
            onClick={() => showToast('Report download coming soon')}
          >
            <Download size={16} />
            Download Report
          </button>
        </div>
      </div>

      {/* Section A — Top Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Students"
          value={totalStudents.toLocaleString()}
          icon={Users}
          iconColorToken="mbbs"
          trend={{ direction: 'up', text: '↑ 10 this week' }}
        />
        <StatCard
          label="Active Students"
          value={activeStudents.toLocaleString()}
          icon={Activity}
          iconColorToken="success"
          trend={{ direction: 'neutral', text: `${((activeStudents / totalStudents) * 100).toFixed(1)}% of total` }}
        />
        <StatCard
          label="Case Logs"
          value={totalCaseLogs.toLocaleString()}
          icon={FileText}
          iconColorToken="violet"
          trend={{ direction: 'up', text: '↑ 320 this week' }}
        />
        <StatCard
          label="New Signups"
          value={newSignupsThisWeek}
          icon={UserPlus}
          iconColorToken="bams"
          trend={{ direction: 'up', text: `↑ ${newSignupsThisWeek} this week` }}
        />
        <StatCard
          label="Avg. Case Logs / Student"
          value={avgCaseLogsPerStudent.toString()}
          icon={TrendingUp}
          iconColorToken="bhms"
          trend={{ direction: 'up', text: '↑ 0.8 this week' }}
        />
      </section>

      {/* Section B — Degree Breakdown Row */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <DegreeSummaryCard
          degree="mbbs"
          label="MBBS"
          studentsCount={mbbsSum.studentsCount}
          activeCount={mbbsSum.activeCount}
          caseLogsCount={mbbsSum.caseLogsCount}
        />
        <DegreeSummaryCard
          degree="bams"
          label="BAMS"
          studentsCount={bamsSum.studentsCount}
          activeCount={bamsSum.activeCount}
          caseLogsCount={bamsSum.caseLogsCount}
        />
        <DegreeSummaryCard
          degree="bhms"
          label="BHMS"
          studentsCount={bhmsSum.studentsCount}
          activeCount={bhmsSum.activeCount}
          caseLogsCount={bhmsSum.caseLogsCount}
        />
        <DonutChartCard
          title="Case Logs by Type"
          data={donutTypeData}
          centerLabel="Total"
          centerValue={donutTypeTotal.toLocaleString()}
        />
      </section>

      {/* Section C — Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <BarChartCard
          title="Students by Semester & Degree"
          data={studentsBySemesterDegree}
          xKey="semester"
          bars={[
            { dataKey: 'mbbs', colorToken: 'mbbs', label: 'MBBS' },
            { dataKey: 'bams', colorToken: 'bams', label: 'BAMS' },
            { dataKey: 'bhms', colorToken: 'bhms', label: 'BHMS' },
          ]}
        />
        <LineChartCard
          title="Case Logs Trend"
          data={caseLogsTrend}
          xKey="date"
          lines={[
            { dataKey: 'practice', colorToken: 'violet', label: 'Practice Mode (Sem 7)' },
            { dataKey: 'real', colorToken: 'teal', label: 'Real Case Log (Sem 8 & 9)' },
          ]}
        />
        <DonutChartCard
          title="Engagement Overview"
          data={engagementData}
          centerLabel="Active"
          centerValue={`${((activeStudents / totalStudents) * 100).toFixed(0)}%`}
          footer={
            <p className="text-xs text-text-secondary">
              <span className="font-medium text-ink">{activeStudents}</span> of{' '}
              <span className="font-medium text-ink">{totalStudents}</span> students active
            </p>
          }
        />
      </section>

      {/* Section D — Activity, Cooldowns, Leaderboard Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity */}
        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="text-sm font-medium text-ink">Recent Activity</h3>
              <a href="#/activity" className="text-xs text-text-secondary hover:text-ink transition-colors">
                View all →
              </a>
            </div>
            <ActivityFeed items={mockActivity} />
          </div>
        </div>

        {/* Upcoming Cooldowns */}
        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="text-sm font-medium text-ink">Upcoming Cooldowns</h3>
              <a href="#/semester-unlock" className="text-xs text-text-secondary hover:text-ink transition-colors">
                View all →
              </a>
            </div>
            <CooldownsList items={mockCooldowns} />
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h3 className="text-sm font-medium text-ink">Top Performers (Logs)</h3>
              <a href="#/students" className="text-xs text-text-secondary hover:text-ink transition-colors">
                View all →
              </a>
            </div>
            <LeaderboardList items={mockLeaderboard} />
          </div>
        </div>
      </section>
    </div>
  );
}
