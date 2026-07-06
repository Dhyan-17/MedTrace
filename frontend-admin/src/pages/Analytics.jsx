import React, { useState, useMemo } from 'react';
import { Users, Activity, FileText, Unlock, TrendingUp, BookOpen, Tag, Eye, Download, Calendar, BarChart2, Clock } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import TabList from '../components/ui/TabList';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import InfoRow from '../components/ui/InfoRow';
import BarChartCard from '../components/charts/BarChartCard';
import LineChartCard from '../components/charts/LineChartCard';
import DonutChartCard from '../components/charts/DonutChartCard';
import { mockStudents } from '../mock/mockStudents';
import { mockBooks } from '../mock/mockBooks';
import { mockRecentCaseLogs } from '../mock/mockRecentCaseLogs';
import {
  caseLogsByType,
  studentsBySemesterDegree,
  caseLogsTrend,
  unlocksCompleted,
  avgCaseLogsPerStudent,
  caseLogsThisWeek,
  caseLogsOverTimeDetailed,
  caseLogsByStatus,
  activeStudentsTrend
} from '../mock/mockAnalytics';
import { getDashboardTotals, getDegreeSummary } from '../utils/dashboardStats';
import { getMostDownloadedCategory } from '../utils/analyticsHelpers';
import { formatDate } from '../utils/formatDate';

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium text-ink">Platform Analytics</h1>
          <p className="text-sm text-text-secondary mt-1">
            Aggregate metrics for student engagement and academic progress
          </p>
        </div>
      </div>

      {/* Main Panel Wrapper */}
      <div className="bg-surface border border-border rounded-xl flex flex-col shadow-sm">
        
        {/* Navigation Tabs */}
        <div className="border-b border-border px-4 pt-4 pb-3">
          <TabList
            tabs={['Overview', 'By Degree', 'By Semester', 'Case Logs', 'Engagement', 'Downloads']}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>

        {/* Tab Content Panel */}
        <div className="p-4">
          {activeTab === 'Overview' && <OverviewTab />}
          {activeTab === 'By Degree' && <ByDegreeTab />}
          {activeTab === 'By Semester' && <BySemesterTab />}
          {activeTab === 'Case Logs' && <CaseLogsTab />}
          {activeTab === 'Engagement' && <EngagementTab />}
          {activeTab === 'Downloads' && <DownloadsTab />}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   Overview Tab Component
   ============================================================================ */
function OverviewTab() {
  const { totalStudents, activeStudents, totalCaseLogs } = getDashboardTotals(mockStudents);

  const engagementData = [
    { name: 'Active', value: activeStudents, colorToken: 'teal' },
    { name: 'Inactive', value: totalStudents - activeStudents, colorToken: 'neutral' },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
          trend={{ direction: 'up', text: `↑ ${caseLogsThisWeek} this week` }}
        />
        <StatCard
          label="Unlocks Completed"
          value={unlocksCompleted.toLocaleString()}
          icon={Unlock}
          iconColorToken="bams"
          trend={{ direction: 'up', text: '↑ 27 this week' }}
        />
        <StatCard
          label="Avg. Case Logs / Student"
          value={avgCaseLogsPerStudent.toString()}
          icon={TrendingUp}
          iconColorToken="bhms"
          trend={{ direction: 'up', text: '↑ 0.8 this week' }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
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
              <span className="font-semibold text-ink">{activeStudents}</span> of{' '}
              <span className="font-medium text-ink">{totalStudents}</span> students active
            </p>
          }
        />
      </div>
    </div>
  );
}

/* ============================================================================
   By Degree Tab Component
   ============================================================================ */
function ByDegreeTab() {
  const mbbsSum = getDegreeSummary(mockStudents, 'mbbs');
  const bamsSum = getDegreeSummary(mockStudents, 'bams');
  const bhmsSum = getDegreeSummary(mockStudents, 'bhms');

  const degreeEnrollmentData = [
    { name: 'MBBS', count: mockStudents.mbbs.length },
    { name: 'BAMS', count: mockStudents.bams.length },
    { name: 'BHMS', count: mockStudents.bhms.length },
  ];

  const degreeCaseLogsData = [
    { name: 'MBBS', count: mbbsSum.caseLogsCount },
    { name: 'BAMS', count: bamsSum.caseLogsCount },
    { name: 'BHMS', count: bhmsSum.caseLogsCount },
  ];

  const degreeRows = [
    {
      id: 'mbbs',
      label: 'MBBS',
      studentsCount: mbbsSum.studentsCount,
      activeCount: mbbsSum.activeCount,
      activePct: mbbsSum.studentsCount > 0 ? ((mbbsSum.activeCount / mbbsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: mbbsSum.caseLogsCount,
      avgCaseLogs: mbbsSum.studentsCount > 0 ? (mbbsSum.caseLogsCount / mbbsSum.studentsCount).toFixed(2) : '0'
    },
    {
      id: 'bams',
      label: 'BAMS',
      studentsCount: bamsSum.studentsCount,
      activeCount: bamsSum.activeCount,
      activePct: bamsSum.studentsCount > 0 ? ((bamsSum.activeCount / bamsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: bamsSum.caseLogsCount,
      avgCaseLogs: bamsSum.studentsCount > 0 ? (bamsSum.caseLogsCount / bamsSum.studentsCount).toFixed(2) : '0'
    },
    {
      id: 'bhms',
      label: 'BHMS',
      studentsCount: bhmsSum.studentsCount,
      activeCount: bhmsSum.activeCount,
      activePct: bhmsSum.studentsCount > 0 ? ((bhmsSum.activeCount / bhmsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: bhmsSum.caseLogsCount,
      avgCaseLogs: bhmsSum.studentsCount > 0 ? (bhmsSum.caseLogsCount / bhmsSum.studentsCount).toFixed(2) : '0'
    }
  ];

  const columns = [
    { key: 'label', label: 'Degree', render: (row) => <Badge tone={row.id} label={row.label} /> },
    { key: 'studentsCount', label: 'Total Students', align: 'right' },
    { key: 'activeCount', label: 'Active Count', align: 'right' },
    { key: 'activePct', label: 'Active Rate', align: 'right' },
    { key: 'caseLogsCount', label: 'Case Logs Count', align: 'right' },
    { key: 'avgCaseLogs', label: 'Avg. Case Logs/Student', align: 'right', render: (row) => <span className="font-semibold text-ink">{row.avgCaseLogs}</span> }
  ];

  return (
    <div className="space-y-6">
      {/* Degree Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarChartCard
          title="Enrollment by Degree"
          data={degreeEnrollmentData}
          xKey="name"
          bars={[{ dataKey: 'count', colorToken: 'mbbs', label: 'Students' }]}
        />
        <BarChartCard
          title="Total Case Logs by Degree"
          data={degreeCaseLogsData}
          xKey="name"
          bars={[{ dataKey: 'count', colorToken: 'violet', label: 'Case Logs' }]}
        />
      </div>

      {/* Comparisons Table */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Degree Breakdown Comparisons</p>
        <DataTable columns={columns} rows={degreeRows} />
      </div>
    </div>
  );
}

/* ============================================================================
   By Semester Tab Component
   ============================================================================ */
function BySemesterTab() {
  const getSemCount = (degree, sem) => mockStudents[degree].filter(s => s.currentSemester === sem).length;
  
  const semRows = [
    {
      semester: 'Semester 7',
      mbbs: getSemCount('mbbs', 7),
      bams: getSemCount('bams', 7),
      bhms: getSemCount('bhms', 7),
      total: getSemCount('mbbs', 7) + getSemCount('bams', 7) + getSemCount('bhms', 7),
      accessMode: 'Practice Mode'
    },
    {
      semester: 'Semester 8',
      mbbs: getSemCount('mbbs', 8),
      bams: getSemCount('bams', 8),
      bhms: getSemCount('bhms', 8),
      total: getSemCount('mbbs', 8) + getSemCount('bams', 8) + getSemCount('bhms', 8),
      accessMode: 'Real Case Log'
    },
    {
      semester: 'Semester 9',
      mbbs: getSemCount('mbbs', 9),
      bams: getSemCount('bams', 9),
      bhms: getSemCount('bhms', 9),
      total: getSemCount('mbbs', 9) + getSemCount('bams', 9) + getSemCount('bhms', 9),
      accessMode: 'Exam + Cooldown'
    }
  ];

  const columns = [
    { key: 'semester', label: 'Semester' },
    { key: 'mbbs', label: 'MBBS Students', align: 'right' },
    { key: 'bams', label: 'BAMS Students', align: 'right' },
    { key: 'bhms', label: 'BHMS Students', align: 'right' },
    { key: 'total', label: 'Total Students', align: 'right', render: (row) => <span className="font-semibold text-ink">{row.total}</span> },
    { key: 'accessMode', label: 'Default Access Mode', render: (row) => <Badge tone={row.accessMode === 'Practice Mode' ? 'violet' : 'teal'} label={row.accessMode} /> }
  ];

  return (
    <div className="space-y-6">
      {/* Distribution Chart */}
      <div className="grid grid-cols-1 gap-4">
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
      </div>

      {/* Semester Distribution Table */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Semester Distribution Matrix</p>
        <DataTable columns={columns} rows={semRows} />
      </div>
    </div>
  );
}

/* ============================================================================
   Case Logs Tab Component
   ============================================================================ */
function CaseLogsTab() {
  const { totalCaseLogs } = getDashboardTotals(mockStudents);

  const columns = [
    {
      key: 'name',
      label: 'Student Name',
      width: '20%',
      render: (row) => <span className="font-medium text-ink">{row.name}</span>,
    },
    {
      key: 'degree',
      label: 'Degree',
      width: '12%',
      render: (row) => <Badge tone={row.degree} label={row.degree.toUpperCase()} />,
    },
    {
      key: 'semester',
      label: 'Semester',
      width: '12%',
      render: (row) => <span>Sem {row.semester}</span>,
    },
    {
      key: 'caseMode',
      label: 'Log Type',
      width: '15%',
      render: (row) => (
        <Badge
          tone={row.caseMode === 'practice' ? 'violet' : 'teal'}
          label={row.caseMode === 'practice' ? 'Practice' : 'Real'}
        />
      ),
    },
    {
      key: 'submittedOn',
      label: 'Submitted On',
      width: '18%',
      render: (row) => <span>{formatDate(row.submittedOn)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      width: '23%',
      render: (row) => {
        let tone = 'neutral';
        if (row.status === 'Reviewed') tone = 'success';
        if (row.status === 'Pending Review') tone = 'warning';
        return <Badge tone={tone} label={row.status} />;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Case Logs"
          value={totalCaseLogs.toLocaleString()}
          icon={FileText}
          iconColorToken="violet"
        />
        <StatCard
          label="Case Logs This Week"
          value={caseLogsThisWeek.toLocaleString()}
          icon={Calendar}
          iconColorToken="success"
          trend={{ direction: 'up', text: `+${caseLogsThisWeek} this week` }}
        />
        {/* Case log review metrics — mock only, no backend workflow yet */}
        <StatCard
          label="Avg. Review Time"
          value="1.8 days"
          icon={Activity}
          iconColorToken="neutral"
          trend={{ direction: 'neutral', text: 'Illustrative mock only' }}
        />
        <StatCard
          label="Pending Review"
          value="47"
          icon={AlertTriangleWrapper}
          iconColorToken="warning"
          trend={{ direction: 'neutral', text: 'Illustrative mock only' }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LineChartCard
          title="Case Logs Submitted Over Time"
          data={caseLogsOverTimeDetailed}
          xKey="date"
          lines={[
            { dataKey: 'practice', colorToken: 'violet', label: 'Practice Mode (Sem 7)' },
            { dataKey: 'real', colorToken: 'teal', label: 'Real Case Log (Sem 8 & 9)' },
            { dataKey: 'pending', colorToken: 'warning', label: 'Pending Review' },
          ]}
        />
        <DonutChartCard
          title="Case Logs by Status"
          data={caseLogsByStatus}
          centerLabel="Total Logs"
          centerValue={totalCaseLogs.toLocaleString()}
        />
      </div>

      {/* Recent Case Logs List */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Recent Submissions Log</p>
        <DataTable columns={columns} rows={mockRecentCaseLogs} emptyMessage="No recent case logs to display." />
      </div>
    </div>
  );
}

// Wrapper for Lucide AlertTriangle in custom color tokens
function AlertTriangleWrapper(props) {
  return <TrendingUp {...props} className="text-warning" />;
}

/* ============================================================================
   Engagement Tab Component
   ============================================================================ */
function EngagementTab() {
  const { totalStudents, activeStudents } = getDashboardTotals(mockStudents);
  const activePct = totalStudents > 0 ? ((activeStudents / totalStudents) * 100).toFixed(1) : '0';

  const engagementData = [
    { name: 'Active', value: activeStudents, colorToken: 'teal' },
    { name: 'Inactive', value: totalStudents - activeStudents, colorToken: 'neutral' },
  ];

  const mbbsSum = getDegreeSummary(mockStudents, 'mbbs');
  const bamsSum = getDegreeSummary(mockStudents, 'bams');
  const bhmsSum = getDegreeSummary(mockStudents, 'bhms');

  const degreeRows = [
    {
      id: 'mbbs',
      label: 'MBBS',
      studentsCount: mbbsSum.studentsCount,
      activeCount: mbbsSum.activeCount,
      activePct: mbbsSum.studentsCount > 0 ? ((mbbsSum.activeCount / mbbsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: mbbsSum.caseLogsCount,
      avgCaseLogs: mbbsSum.studentsCount > 0 ? (mbbsSum.caseLogsCount / mbbsSum.studentsCount).toFixed(2) : '0'
    },
    {
      id: 'bams',
      label: 'BAMS',
      studentsCount: bamsSum.studentsCount,
      activeCount: bamsSum.activeCount,
      activePct: bamsSum.studentsCount > 0 ? ((bamsSum.activeCount / bamsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: bamsSum.caseLogsCount,
      avgCaseLogs: bamsSum.studentsCount > 0 ? (bamsSum.caseLogsCount / bamsSum.studentsCount).toFixed(2) : '0'
    },
    {
      id: 'bhms',
      label: 'BHMS',
      studentsCount: bhmsSum.studentsCount,
      activeCount: bhmsSum.activeCount,
      activePct: bhmsSum.studentsCount > 0 ? ((bhmsSum.activeCount / bhmsSum.studentsCount) * 100).toFixed(1) + '%' : '0%',
      caseLogsCount: bhmsSum.caseLogsCount,
      avgCaseLogs: bhmsSum.studentsCount > 0 ? (bhmsSum.caseLogsCount / bhmsSum.studentsCount).toFixed(2) : '0'
    }
  ];

  const tableColumns = [
    { key: 'label', label: 'Degree', render: (row) => <Badge tone={row.id} label={row.label} /> },
    { key: 'studentsCount', label: 'Total Students', align: 'right' },
    { key: 'activeCount', label: 'Active', align: 'right' },
    { key: 'inactive', label: 'Inactive', align: 'right', render: (row) => row.studentsCount - row.activeCount },
    { key: 'activePct', label: 'Active %', align: 'right' },
    { key: 'avgCaseLogs', label: 'Avg. Case Logs/Student', align: 'right', render: (row) => <span className="font-semibold text-ink">{row.avgCaseLogs}</span> }
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Students"
          value={activeStudents.toLocaleString()}
          icon={Users}
          iconColorToken="success"
          trend={{ direction: 'neutral', text: `${activePct}% of total` }}
        />
        {/* Engagement session metrics — mock only, no backend tracking yet */}
        <StatCard
          label="Daily Active (avg)"
          value="312"
          icon={Activity}
          iconColorToken="mbbs"
          trend={{ direction: 'neutral', text: 'Illustrative mock only' }}
        />
        <StatCard
          label="Weekly Active"
          value="856"
          icon={BarChart2}
          iconColorToken="violet"
          trend={{ direction: 'neutral', text: 'Illustrative mock only' }}
        />
        <StatCard
          label="Avg. Session Length"
          value="24 min"
          icon={Clock}
          iconColorToken="neutral"
          trend={{ direction: 'neutral', text: 'Illustrative mock only' }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LineChartCard
          title="Active Students Trend"
          data={activeStudentsTrend}
          xKey="date"
          lines={[{ dataKey: 'active', colorToken: 'teal', label: 'Daily Active Students' }]}
        />
        <DonutChartCard
          title="Engagement Overview"
          data={engagementData}
          centerLabel="Active"
          centerValue={`${activePct}%`}
          footer={
            <p className="text-xs text-text-secondary">
              <span className="font-semibold text-ink">{activeStudents}</span> of{' '}
              <span className="font-medium text-ink">{totalStudents}</span> students active
            </p>
          }
        />
      </div>

      {/* Table breakdown */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Active Student Segment by Degree</p>
        <DataTable columns={tableColumns} rows={degreeRows} />
      </div>
    </div>
  );
}

/* ============================================================================
   Downloads Tab Component
   ============================================================================ */
function DownloadsTab() {
  const totalDownloads = useMemo(() => mockBooks.reduce((acc, b) => acc + b.downloads, 0), []);
  const totalViews = useMemo(() => mockBooks.reduce((acc, b) => acc + b.views, 0), []);
  const mostDownloaded = useMemo(() => getMostDownloadedCategory(mockBooks), []);

  const downloadsDegreeData = useMemo(() => {
    const totals = { mbbs: 0, bams: 0, bhms: 0, all: 0 };
    mockBooks.forEach((b) => {
      totals[b.degree] = (totals[b.degree] || 0) + b.downloads;
    });
    return [
      { name: 'MBBS', count: totals.mbbs },
      { name: 'BAMS', count: totals.bams },
      { name: 'BHMS', count: totals.bhms },
      { name: 'All Degrees', count: totals.all },
    ];
  }, []);

  const topBooksData = useMemo(() => {
    return [...mockBooks]
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 5);
  }, []);

  const sortedBooks = useMemo(() => {
    return [...mockBooks].sort((a, b) => b.downloads - a.downloads);
  }, []);

  const tableColumns = [
    {
      key: 'title',
      label: 'Book Title',
      width: '35%',
      render: (row) => <span className="font-medium text-ink leading-tight">{row.title}</span>,
    },
    {
      key: 'degree',
      label: 'Degree',
      width: '15%',
      render: (row) => (
        <Badge
          tone={row.degree === 'all' ? 'neutral' : row.degree}
          label={row.degree === 'all' ? 'All Degrees' : row.degree.toUpperCase()}
        />
      ),
    },
    {
      key: 'type',
      label: 'Type',
      width: '15%',
      render: (row) => (
        <span className="inline-block border border-border bg-paper/20 rounded-full px-2 py-0.5 text-xs text-text-secondary font-medium">
          {row.type}
        </span>
      ),
    },
    { key: 'downloads', label: 'Downloads', width: '11%', align: 'right' },
    { key: 'views', label: 'Views', width: '11%', align: 'right' },
    {
      key: 'ratio',
      label: 'Downloads / Views Ratio',
      width: '13%',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-ink">
          {row.views > 0 ? ((row.downloads / row.views) * 100).toFixed(0) + '%' : '0%'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Downloads"
          value={totalDownloads.toLocaleString()}
          icon={Download}
          iconColorToken="teal"
        />
        <StatCard
          label="Total Views"
          value={totalViews.toLocaleString()}
          icon={Eye}
          iconColorToken="violet"
        />
        <StatCard
          label="Most Downloaded Category"
          value={mostDownloaded}
          icon={Tag}
          iconColorToken="neutral"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarChartCard
          title="Downloads by Degree"
          data={downloadsDegreeData}
          xKey="name"
          bars={[{ dataKey: 'count', colorToken: 'teal', label: 'Downloads' }]}
        />
        <BarChartCard
          title="Top 5 Downloaded Books"
          data={topBooksData}
          xKey="title"
          orientation="horizontal"
          bars={[{ dataKey: 'downloads', colorToken: 'violet', label: 'Downloads' }]}
        />
      </div>

      {/* Table Breakdown */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Resource Access Analysis Matrix</p>
        <DataTable columns={tableColumns} rows={sortedBooks} />
      </div>
    </div>
  );
}
