import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Bell, ChevronRight, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import TabList from '../components/ui/TabList';
import SearchInput from '../components/ui/SearchInput';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import NewDiscussionModal from '../components/community/NewDiscussionModal';
import { mockDiscussions as initialDiscussions } from '../mock/mockDiscussions';
import { getTopContributors, getTrendingSystems } from '../utils/communityHelpers';
import { formatDate } from '../utils/formatDate';

function getInitials(name) {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function Community() {
  const { student } = useAuth();
  const { showToast } = useToast();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All Discussions');
  const [showAllSemesters, setShowAllSemesters] = useState(false);

  // Discussions state
  const [discussions, setDiscussions] = useState(initialDiscussions);

  // Modal control states
  const [newDiscussionOpen, setNewDiscussionOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState(null);

  // Local thread reply text state
  const [replyText, setReplyText] = useState('');

  // Reset reply input state when thread changes
  useEffect(() => {
    setReplyText('');
  }, [activeThreadId]);

  // Derive active thread dynamically from discussions state
  const activeThread = useMemo(() => {
    return discussions.find((d) => d.id === activeThreadId);
  }, [discussions, activeThreadId]);

  // Handle post reply
  const handlePostReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThreadId) return;

    const newReply = {
      id: `reply-${Date.now()}`,
      authorName: student.name,
      text: replyText.trim(),
    };

    setDiscussions((prev) =>
      prev.map((d) => {
        if (d.id !== activeThreadId) return d;
        return {
          ...d,
          replyCount: d.replyCount + 1,
          replies: [...(d.replies || []), newReply],
        };
      })
    );
    setReplyText('');
    showToast('Reply posted');
  };

  // Toggle thread following state
  const toggleFollow = (threadId) => {
    setDiscussions((prev) =>
      prev.map((d) => (d.id === threadId ? { ...d, isFollowing: !d.isFollowing } : d))
    );
    showToast('Discussion follow preference updated');
  };

  // Create new thread
  const handleCreateDiscussion = (newDisc) => {
    // Add default replies list and semester attributes to new post
    const currentSem = student?.currentSemester || 7;
    const enriched = {
      ...newDisc,
      semester: currentSem,
      replies: [],
    };
    setDiscussions((prev) => [enriched, ...prev]);
    showToast('Discussion posted');
  };

  // Semester Scoping logic
  const semesterFiltered = useMemo(() => {
    if (showAllSemesters) return discussions;
    const currentSem = student?.currentSemester || 7;
    return discussions.filter((d) => d.semester === currentSem);
  }, [showAllSemesters, discussions, student?.currentSemester]);

  // Tab Filtering logic
  const tabFiltered = useMemo(() => {
    if (activeTab === 'All Discussions') return semesterFiltered;
    if (activeTab === 'My Discussions') return semesterFiltered.filter((d) => d.authorId === student?.id);
    if (activeTab === 'Following') return semesterFiltered.filter((d) => d.isFollowing);
    return semesterFiltered;
  }, [activeTab, semesterFiltered, student?.id]);

  // Search filtering
  const filteredDiscussions = useMemo(() => {
    if (!searchTerm.trim()) return tabFiltered;
    const q = searchTerm.trim().toLowerCase();
    return tabFiltered.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.system.toLowerCase().includes(q) ||
        (d.linkedCase && d.linkedCase.title.toLowerCase().includes(q))
    );
  }, [tabFiltered, searchTerm]);

  // Derive sidebar widgets from reactive list
  const topContributors = useMemo(() => getTopContributors(discussions, 5), [discussions]);
  const trendingSystems = useMemo(() => getTrendingSystems(discussions, 5), [discussions]);

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-ink">Community</h1>
          <p className="text-sm text-text-secondary mt-1">
            Discuss cases, share insights, and learn from your peers.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
          <SearchInput
            placeholder="Search discussions..."
            value={searchTerm}
            onChange={setSearchTerm}
          />
          <button
            onClick={() => setNewDiscussionOpen(true)}
            className="btn-primary py-2 px-3 flex items-center gap-2"
          >
            <Plus size={16} /> New Discussion
          </button>
        </div>
      </div>

      {/* Two-column layout grid */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content Pane */}
        <div className="flex-1 space-y-4">
          {/* Tabs + Semester Scoping Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border gap-2 pb-1">
            <TabList
              tabs={['All Discussions', 'My Discussions', 'Following']}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
            <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer select-none py-1 hover:text-brand transition-colors">
              <input
                type="checkbox"
                checked={showAllSemesters}
                onChange={(e) => setShowAllSemesters(e.target.checked)}
                className="rounded border-border text-brand focus:ring-brand cursor-pointer shrink-0"
              />
              <span>Show discussions from all semesters</span>
            </label>
          </div>

          {/* Threads list */}
          {filteredDiscussions.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No discussions yet"
              description="Start a new discussion thread to ask a question or share a case insight with clinical peers."
            />
          ) : (
            <div className="space-y-3">
              {filteredDiscussions.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setActiveThreadId(d.id);
                  }}
                  className="w-full text-left bg-surface rounded-xl border border-border p-4 hover:shadow-card-hover hover:border-brand-soft transition-all select-none"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-2">
                      <p className="text-sm font-medium text-ink leading-snug">{d.title}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="neutral" label={d.system} />
                        {d.linkedCase && <Badge tone="teal" label={d.linkedCase.title} />}
                        <span className="text-[10px] text-text-muted bg-paper px-2 py-0.5 rounded-full border border-border/40">
                          Semester {d.semester}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-text-secondary">{d.replyCount} replies</p>
                      <p className="text-[10px] text-text-muted mt-1">{formatDate(d.lastActivity)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-secondary mt-3">Started by {d.authorName}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Widgets Panel */}
        <div className="w-full lg:w-72 shrink-0 space-y-4">
          {/* Top Contributors */}
          <div className="bg-surface border border-border rounded-xl shadow-sm p-4">
            <p className="text-sm font-medium mb-3 text-ink">Top Contributors</p>
            <div className="space-y-2.5">
              {topContributors.map((c, i) => (
                <div key={c.name} className="flex items-center gap-2.5 text-xs">
                  <span className="text-text-secondary w-3">{i + 1}</span>
                  <div className="w-6 h-6 rounded-full bg-brand-bg text-brand flex items-center justify-center font-medium">
                    {getInitials(c.name)}
                  </div>
                  <span className="flex-1 truncate text-ink">{c.name}</span>
                  <span className="text-text-muted">{c.postCount} posts</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trending Tags */}
          <div className="bg-surface border border-border rounded-xl shadow-sm p-4">
            <p className="text-sm font-medium mb-3 text-ink">Trending Tags</p>
            <div className="flex flex-wrap gap-2">
              {trendingSystems.map((s) => (
                <button
                  key={s}
                  onClick={() => setSearchTerm(s)}
                  className="text-xs border border-border rounded-full px-2.5 py-1 text-text-secondary hover:bg-paper transition-colors bg-surface"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* New Discussion thread popup */}
      <NewDiscussionModal
        isOpen={newDiscussionOpen}
        onClose={() => setNewDiscussionOpen(false)}
        onCreate={handleCreateDiscussion}
      />

      {/* Interactive Thread Detail Modal */}
      {activeThread && (
        <Modal
          isOpen={!!activeThread}
          onClose={() => setActiveThreadId(null)}
          title="Case Discussion Detail"
        >
          <div className="space-y-4">
            {/* Header info */}
            <div>
              <h3 className="text-base font-medium text-ink leading-snug">{activeThread.title}</h3>
              <div className="flex items-center gap-2 flex-wrap mt-2">
                <Badge tone="neutral" label={activeThread.system} />
                {activeThread.linkedCase && <Badge tone="teal" label={activeThread.linkedCase.title} />}
                <Badge tone="info" label={`Semester ${activeThread.semester}`} />
              </div>
              <p className="text-xs text-text-secondary mt-2">Started by {activeThread.authorName}</p>
            </div>

            {/* Discussion body text */}
            <div className="bg-paper/40 p-4 rounded-xl border border-border/40 text-xs text-text-secondary leading-relaxed">
              {activeThread.body}
            </div>

            {/* Replies section */}
            <div className="border-t border-border pt-4 space-y-4">
              {/* Follow toggling button */}
              <button
                className={`text-xs flex items-center gap-1.5 font-medium transition-colors ${
                  activeThread.isFollowing ? 'text-brand' : 'text-text-secondary hover:text-brand'
                }`}
                onClick={() => toggleFollow(activeThread.id)}
              >
                <Bell size={14} />
                <span>{activeThread.isFollowing ? 'Following' : 'Follow this discussion'}</span>
              </button>

              <p className="text-xs font-medium text-ink">{(activeThread.replies || []).length} Replies</p>

              {/* Replies list */}
              <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                {(activeThread.replies || []).map((r) => (
                  <div key={r.id} className="flex gap-3 text-xs">
                    <div className="w-8 h-8 rounded-full bg-brand-bg text-brand flex items-center justify-center font-medium shrink-0">
                      {getInitials(r.authorName)}
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-medium text-ink">{r.authorName}</p>
                      <p className="text-text-secondary leading-relaxed font-normal">{r.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Reply Form */}
              <form onSubmit={handlePostReply} className="flex gap-2 pt-2">
                <input
                  type="text"
                  className="flex-1 px-3 py-2 border border-border rounded-lg text-xs bg-surface text-ink focus:outline-none focus:border-brand"
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="btn-primary py-2 px-4 text-xs font-medium rounded-lg"
                >
                  Reply
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
