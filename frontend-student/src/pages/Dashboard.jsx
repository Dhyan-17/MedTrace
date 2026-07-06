import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileStack,
  Flame,
  Users,
  FileText,
  Plus,
  LayoutTemplate,
  BookOpen,
  BarChart3,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudentData } from '../context/StudentDataContext';
import StatCard from '../components/ui/StatCard';
import ProgressRing from '../components/ui/ProgressRing';
import LineChartCard from '../components/charts/LineChartCard';
import Badge from '../components/ui/Badge';
import { getGreeting } from '../utils/getGreeting';
import { statusToBadgeTone } from '../utils/statusHelpers';
import { mockRecentCases } from '../mock/mockActivity';
import { mockTasks as initialTasks } from '../mock/mockTasks';
import { continueReading } from '../mock/mockBooks';
import { mockMcqSets } from '../mock/mockMcqSets';

// Chart data
const PROGRESS_DATA = [
  { date: 'May 28', practiceScore: 65, caseCompletion: 20 },
  { date: 'May 29', practiceScore: 68, caseCompletion: 25 },
  { date: 'May 30', practiceScore: 70, caseCompletion: 28 },
  { date: 'May 31', practiceScore: 72, caseCompletion: 35 },
  { date: 'Jun 1', practiceScore: 75, caseCompletion: 40 },
  { date: 'Jun 2', practiceScore: 80, caseCompletion: 42 },
  { date: 'Jun 3', practiceScore: 85, caseCompletion: 45 },
];

export default function Dashboard() {
  const { student } = useAuth();
  const { data: studentData } = useStudentData();
  const continueReadingProgress = studentData?.bookProgress['BOOK-0004'] ?? 0;
  
  const completedMcqs = useMemo(() => {
    return Object.entries(studentData?.mcqResults || {}).map(([setId, res]) => {
      const set = mockMcqSets[setId];
      return {
        id: setId,
        title: set?.title || setId,
        score: res.score,
        total: res.total,
        timestamp: res.timestamp,
      };
    });
  }, [studentData?.mcqResults]);

  const navigate = useNavigate();
  const [tasks, setTasks] = useState(initialTasks);
  const [progressRange, setProgressRange] = useState('This Week');

  const greetingName = student.name.replace('Dr. ', '');

  const toggleTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Greeting Hero */}
      <div className="mb-2">
        <h1 className="text-xl font-medium text-ink">
          {getGreeting()}, {greetingName} 👋
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Here's your overview for Semester {student.currentSemester}
        </p>
      </div>

      {/* 2. Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Practice Score */}
        <StatCard
          label="Practice Score"
          visual={
            <ProgressRing
              value={85}
              size={48}
              strokeWidth={5}
              colorToken="brand"
              label="85"
            />
          }
          trend={{ direction: 'up', text: '↑ 12 from last week' }}
        />

        {/* Cases Logged */}
        <StatCard
          label="Cases Logged"
          value={8}
          icon={FileStack}
          iconColorToken="teal"
          trend={{ direction: 'neutral', text: '2 this week' }}
        />

        {/* Study Streak */}
        <StatCard
          label="Study Streak"
          value="10 days"
          icon={Flame}
          iconColorToken="warning"
          trend={{ direction: 'neutral', text: 'Best: 15 days' }}
        />

        {/* Learning Progress */}
        <StatCard
          label="Learning Progress"
          value="78%"
          visual={
            <div className="w-full h-1.5 bg-paper rounded-full mt-2 overflow-hidden border border-border/40">
              <div
                className="h-full bg-brand rounded-full transition-all duration-300"
                style={{ width: '78%' }}
              />
            </div>
          }
          visualPosition="bottom"
          trend={{ direction: 'neutral', text: 'Semester progress' }}
        />

        {/* Peer Reviews */}
        <StatCard
          label="Peer Reviews"
          value={5}
          icon={Users}
          iconColorToken="simulated"
          trend={{ direction: 'up', text: '↑ 1 this week' }}
        />
      </div>

      {/* 3. Recent Case Activity + Progress Overview Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Case Activity */}
        <div className="bg-surface rounded-xl border border-border p-5 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-sm font-medium mb-4 text-ink">Recent Case Activity</p>
            <div className="space-y-4">
              {mockRecentCases.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-${item.typeToken}-bg text-${item.typeToken} shrink-0`}>
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{item.title}</p>
                      <p className="text-xs text-text-secondary truncate">
                        {item.typeLabel} · {item.system}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge tone={statusToBadgeTone(item.status)} label={item.status} />
                    <p className="text-[10px] text-text-muted mt-1">{item.timeAgo}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic completed MCQs section */}
            {completedMcqs.length > 0 && (
              <div className="mt-5 pt-5 border-t border-border/60">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">Completed MCQ Practice</p>
                <div className="space-y-2.5">
                  {completedMcqs.map((mcq) => (
                    <div key={mcq.id} className="flex items-center justify-between text-sm py-1">
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-medium text-ink truncate">{mcq.title}</p>
                      </div>
                      <Badge tone={Math.round((mcq.score / mcq.total) * 100) >= 70 ? 'success' : 'warning'} label={`${mcq.score}/${mcq.total} Correct`} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => navigate('/cases')}
            className="text-sm text-brand font-medium mt-6 inline-flex items-center gap-1 hover:text-brand/80 transition-colors text-left w-fit self-start"
          >
            View all cases <ArrowRight size={14} />
          </button>
        </div>

        {/* Progress Overview Line Chart */}
        <LineChartCard
          title="Progress Overview"
          data={PROGRESS_DATA}
          xKey="date"
          lines={[
            { dataKey: 'practiceScore', colorToken: 'brand', label: 'Practice Score' },
            { dataKey: 'caseCompletion', colorToken: 'teal', label: 'Case Completion' },
          ]}
          headerAction={
            <select
              value={progressRange}
              onChange={(e) => setProgressRange(e.target.value)}
              className="text-xs border border-border bg-surface text-text-secondary rounded-md px-2 py-1 focus:outline-none cursor-pointer font-medium"
            >
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
            </select>
          }
        />
      </div>

      {/* 4. Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Upcoming Tasks */}
        <div className="bg-surface rounded-xl border border-border p-5 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-sm font-medium mb-4 text-ink">Upcoming Tasks</p>
            <div className="space-y-3.5">
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className="flex items-center justify-between text-sm cursor-pointer select-none hover:bg-paper/40 p-1 -m-1 rounded transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                      className="rounded border-border text-brand focus:ring-brand shrink-0 cursor-pointer"
                    />
                    <span className={`truncate ${task.done ? 'line-through text-text-muted font-normal' : 'text-ink font-normal'}`}>
                      {task.label}
                    </span>
                  </span>
                  <span className="text-xs text-text-secondary shrink-0">{task.due}</span>
                </label>
              ))}
            </div>
          </div>
          <button
            onClick={() => {}}
            className="text-sm text-brand font-medium mt-6 inline-flex items-center gap-1 hover:text-brand/80 transition-colors text-left w-fit self-start"
          >
            View all tasks <ArrowRight size={14} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="bg-surface rounded-xl border border-border p-5 shadow-sm">
          <p className="text-sm font-medium mb-4 text-ink">Quick Actions</p>
          <div className="space-y-2.5">
            <button
              className="w-full flex items-center gap-2 rounded-lg bg-brand text-white px-4 py-2.5 text-sm font-medium hover:bg-brand/90 transition-colors"
              onClick={() => navigate('/cases')}
            >
              <Plus size={16} /> New Case
            </button>
            <button
              className="w-full flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-secondary hover:bg-paper font-medium transition-colors bg-surface"
              onClick={() => navigate('/cases')}
            >
              <LayoutTemplate size={16} className="text-text-muted" /> Browse Templates
            </button>
            <button
              className="w-full flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-secondary hover:bg-paper font-medium transition-colors bg-surface"
              onClick={() => navigate('/books')}
            >
              <BookOpen size={16} className="text-text-muted" /> Study Resources
            </button>
            <button
              className="w-full flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-secondary hover:bg-paper font-medium transition-colors bg-surface"
              onClick={() => navigate('/analytics')}
            >
              <BarChart3 size={16} className="text-text-muted" /> View Analytics
            </button>
          </div>
        </div>

        {/* Continue Reading */}
        <div className="bg-surface rounded-xl border border-border p-5 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-sm font-medium mb-4 text-ink">Continue Reading</p>
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-16 rounded-lg bg-brand-bg flex items-center justify-center shrink-0 border border-brand/10">
                <BookOpen size={20} className="text-brand" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate leading-snug">{continueReading.title}</p>
                <p className="text-xs text-text-secondary mt-0.5 truncate">{continueReading.subject}</p>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-secondary font-medium">
                <span>Reading Progress</span>
                <span>{continueReadingProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-paper rounded-full overflow-hidden border border-border/40">
                <div
                  className="h-full bg-brand rounded-full transition-all duration-300"
                  style={{ width: `${continueReadingProgress}%` }}
                />
              </div>
            </div>
          </div>
          <button
            className="w-full rounded-lg bg-ink hover:opacity-90 text-white text-sm py-2.5 font-medium transition-opacity mt-6"
            onClick={() => navigate('/books')}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
