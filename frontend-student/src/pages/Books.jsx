import React, { useState, useMemo, useEffect } from 'react';
import { ShieldCheck, StickyNote, HelpCircle, BookOpen, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import TabList from '../components/ui/TabList';
import SearchInput from '../components/ui/SearchInput';
import Dropdown from '../components/ui/Dropdown';
import ResourceCard from '../components/ui/ResourceCard';
import BookCard from '../components/ui/BookCard';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { mockBooks, recommended } from '../mock/mockBooks';
import { useStudentData } from '../context/StudentDataContext';
import McqQuizView from '../components/mcq/McqQuizView';

export default function Books() {
  const { student } = useAuth();
  const { showToast } = useToast();
  const { data: studentData, setBookProgress } = useStudentData();

  const currentSemester = student?.currentSemester || 7;
  const degree = student?.degree || 'mbbs';

  // Search & Filter state
  const [selectedSemester, setSelectedSemester] = useState(currentSemester);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('All Books');

  // Preview Modal state
  const [previewBook, setPreviewBook] = useState(null);

  // MCQ state
  const [activeQuizId, setActiveQuizId] = useState(null);

  // Sync selectedSemester with student currentSemester when loaded
  useEffect(() => {
    if (student?.currentSemester) {
      setSelectedSemester(student.currentSemester);
    }
  }, [student]);

  // Derive unique subjects list from mockBooks (scoped to selected semester and student's degree)
  const subjectOptions = useMemo(() => {
    const degreeBooks = mockBooks.filter(
      (b) =>
        b.semesters &&
        b.semesters.includes(selectedSemester) &&
        (b.degree === degree || b.degree === 'all')
    );
    const subjects = degreeBooks.map((b) => b.subject).filter(Boolean);
    const unique = Array.from(new Set(subjects));
    return unique.map((s) => ({ value: s, label: s }));
  }, [selectedSemester, degree]);

  // Reset type & subject filter when switching tabs or semesters to avoid conflicting views
  useEffect(() => {
    setTypeFilter('all');
    setSubjectFilter('all');
  }, [activeTab, selectedSemester]);

  // Combine filters: Tab filter -> Subject filter -> Type filter -> Search query
  const filteredBooks = useMemo(() => {
    // 0. Filter by Selected Semester & Student's degree
    let rows = mockBooks.filter(
      (b) =>
        b.semesters &&
        b.semesters.includes(selectedSemester) &&
        (b.degree === degree || b.degree === 'all')
    );

    // 1. Tab filter
    if (activeTab === 'My Notes') {
      rows = rows.filter((b) => b.type === 'Notes' && b.isPersonal);
    }

    // 2. Subject filter
    if (subjectFilter !== 'all') {
      rows = rows.filter((b) => b.subject === subjectFilter);
    }

    // 3. Type filter
    if (typeFilter !== 'all') {
      rows = rows.filter((b) => b.type === typeFilter);
    }

    // 4. Search query
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      rows = rows.filter((b) => b.title.toLowerCase().includes(q));
    }

    return rows;
  }, [selectedSemester, degree, activeTab, subjectFilter, typeFilter, searchTerm]);

  // Open Preview Modal
  const openBookPreview = (book) => {
    setPreviewBook(book);
  };

  // Open Recommended Preview Modal
  const openRecommendedPreview = () => {
    const found = mockBooks.find((b) => b.title.includes(recommended.title));
    if (found) {
      setPreviewBook(found);
    } else {
      setPreviewBook({
        id: 'RECOMMENDED',
        title: recommended.title,
        subject: recommended.subject,
        type: recommended.type === 'Quick Notes' ? 'Notes' : 'Guideline',
        coverColor: 'purple',
        externalUrl: null,
      });
    }
  };

  const handleContinueReading = () => {
    if (previewBook.externalUrl) {
      window.open(previewBook.externalUrl, '_blank', 'noopener,noreferrer');
      showToast(`Resuming session: ${previewBook.title}`);
    } else {
      showToast(`Opened local resource: ${previewBook.title}`);
    }
    setPreviewBook(null);
  };

  const handleShortcutClick = (type) => {
    setActiveTab('All Books');
    setTypeFilter((prev) => (prev === type ? 'all' : type));
  };

  // If in quiz mode, override page rendering to show MCQ full screen
  if (activeQuizId) {
    return (
      <div className="py-2">
        <McqQuizView setId={activeQuizId} onExit={() => setActiveQuizId(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-ink">Books</h1>
          <p className="text-sm text-text-secondary mt-1">
            Access your essential medical books, notes, and study resources.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
          <Dropdown
            options={[1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => ({ value: s, label: `Semester ${s}` }))}
            value={selectedSemester}
            onChange={(val) => setSelectedSemester(Number(val))}
          />
          <Dropdown
            label="All Subjects"
            options={subjectOptions}
            value={subjectFilter}
            onChange={setSubjectFilter}
          />
          <SearchInput
            placeholder="Search books..."
            value={searchTerm}
            onChange={setSearchTerm}
          />
        </div>
      </div>

      {/* Resource category shortcuts grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResourceCard
          icon={ShieldCheck}
          title="Clinical Guidelines"
          description="Evidence-based protocols and guidelines"
          onClick={() => handleShortcutClick('Guideline')}
        />
        <ResourceCard
          icon={StickyNote}
          title="Quick Notes"
          description="Concise reference study notes"
          onClick={() => handleShortcutClick('Notes')}
        />
        <ResourceCard
          icon={HelpCircle}
          title="MCQ Practice"
          description="Test your clinical semester targets"
          onClick={() => handleShortcutClick('MCQ Set')}
        />
      </div>

      {/* Clear active shortcuts filter indicator */}
      {typeFilter !== 'all' && (
        <div className="flex items-center justify-between bg-brand-bg text-brand px-4 py-2 rounded-lg text-xs font-medium">
          <span>Active filter: showing only {typeFilter} entries</span>
          <button
            onClick={() => setTypeFilter('all')}
            className="underline hover:text-brand-soft"
          >
            Clear Filter
          </button>
        </div>
      )}

      {/* Tabs segment */}
      <div className="border-b border-border">
        <TabList
          tabs={['All Books', 'My Notes']}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* Books grid display list */}
      <div>
        {filteredBooks.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={activeTab === 'My Notes' ? 'No personal notes yet' : 'No books found'}
            description={
              activeTab === 'My Notes'
                ? 'Revision notes you create while studying will appear here.'
                : `No books available for Semester ${selectedSemester} yet. Check back soon, or browse another semester.`
            }
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredBooks.map((book) => {
              const progressVal = studentData?.bookProgress[book.id] ?? 0;
              return (
                <BookCard
                  key={book.id}
                  title={book.title}
                  subject={book.subject}
                  progress={progressVal}
                  coverColor={book.coverColor}
                  onClick={() => {
                    if (book.type === 'MCQ Set') {
                      setActiveQuizId(book.mcqSetId);
                    } else {
                      openBookPreview(book);
                    }
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Recommended for You widget */}
      <div className="pt-6 border-t border-border/40">
        <p className="text-sm font-medium mb-3 text-ink">Recommended for You</p>
        <div
          onClick={openRecommendedPreview}
          className="bg-surface border border-border rounded-xl shadow-sm p-4 flex items-center justify-between hover:border-brand-soft hover:shadow-card-hover transition-all cursor-pointer select-none"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-bg flex items-center justify-center">
              <StickyNote size={18} className="text-violet" />
            </div>
            <div>
              <p className="text-sm font-medium text-ink leading-snug">{recommended.title}</p>
              <p className="text-xs text-text-secondary mt-0.5">{recommended.type} · {recommended.subject}</p>
            </div>
          </div>
          <ChevronRight size={16} className="text-text-muted" />
        </div>
      </div>

      {/* Book preview modal */}
      {previewBook && (
        <Modal
          isOpen={!!previewBook}
          onClose={() => setPreviewBook(null)}
          title="Study Resource Preview"
          footer={
            <>
              <button
                onClick={() => setPreviewBook(null)}
                className="btn-secondary py-2 px-4"
              >
                Close
              </button>
              {previewBook.externalUrl ? (
                <a
                  href={previewBook.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary py-2 px-4 inline-flex items-center justify-center text-center text-xs font-semibold"
                  onClick={() => {
                    showToast(`Opening: ${previewBook.title}`);
                    setPreviewBook(null);
                  }}
                >
                  Open Book ↗
                </a>
              ) : (
                <button
                  onClick={handleContinueReading}
                  className="btn-primary py-2 px-4"
                >
                  Continue Reading
                </button>
              )}
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 border-b border-border pb-4">
              <div className={`w-16 h-20 rounded-lg bg-${previewBook.coverColor}-bg flex items-center justify-center shrink-0 border border-border/40`}>
                <BookOpen size={24} className={`text-${previewBook.coverColor}`} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-medium text-ink leading-snug truncate">{previewBook.title}</h3>
                <p className="text-xs text-text-secondary mt-1">{previewBook.subject} · {previewBook.type}</p>
              </div>
            </div>

            {/* Reading progress display */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-text-secondary">
                <span>Reading progress</span>
                <span>{studentData?.bookProgress[previewBook.id] ?? 0}%</span>
              </div>
              <div className="w-full h-2 bg-paper rounded-full overflow-hidden border border-border/40">
                <div
                  className="h-full bg-brand rounded-full transition-all duration-300"
                  style={{ width: `${studentData?.bookProgress[previewBook.id] ?? 0}%` }}
                />
              </div>
            </div>

            {/* Manual Progress Updater */}
            <div className="mt-4 pb-2 border-t border-border pt-4">
              <p className="text-xs font-semibold text-text-secondary mb-2">Update your reading progress</p>
              <div className="flex gap-2">
                {[25, 50, 75, 100].map((pct) => {
                  const currentProgress = studentData?.bookProgress[previewBook.id] ?? 0;
                  return (
                    <button
                      key={pct}
                      className={`text-xs rounded-full px-3 py-1 border transition-all ${
                        currentProgress >= pct
                          ? 'bg-brand text-white border-brand font-medium'
                          : 'border-border text-text-secondary hover:bg-paper'
                      }`}
                      onClick={() => setBookProgress(previewBook.id, pct)}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 text-xs text-text-secondary leading-relaxed bg-paper/60 p-3 rounded-lg border border-border/40">
              <p>
                This textbook resource has been authorized for {student?.degree?.toUpperCase()} Semester {student?.currentSemester}. Notes and bookmarks saved on this item will sync with your device automatically.
              </p>
              {!previewBook.externalUrl && (
                <p className="text-text-muted mt-2 font-medium italic">
                  Not available online — check your library
                </p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
