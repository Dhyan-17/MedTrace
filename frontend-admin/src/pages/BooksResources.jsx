import React, { useState, useMemo, useEffect } from 'react';
import { BookOpen, Tag, Download, Eye, Pencil, Archive, RefreshCw, Calendar, User, SlidersHorizontal } from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import TabList from '../components/ui/TabList';
import SearchInput from '../components/ui/SearchInput';
import Pagination from '../components/ui/Pagination';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import DegreeTabs from '../components/ui/DegreeTabs';
import AdminBookCard from '../components/books/AdminBookCard';
import AddBookModal from '../components/books/AddBookModal';
import { mockBooks } from '../mock/mockBooks';
import { formatDate } from '../utils/formatDate';
import { useToast } from '../components/ui/Toast';

export default function BooksResources() {
  const { showToast } = useToast();
  const [booksList, setBooksList] = useState(mockBooks);
  const [activeTab, setActiveTab] = useState('All Books');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [addBookOpen, setAddBookOpen] = useState(false);
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const [selectedPreviewBook, setSelectedPreviewBook] = useState(null);

  // Search & hierarchy pickers
  const [selectedSemester, setSelectedSemester] = useState(7); // default Sem 7
  const [selectedDegree, setSelectedDegree] = useState('all'); // default all

  const pageSize = 8; // card grid fits nicely in rows of 4

  // Reset pagination on filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, selectedSemester, selectedDegree]);

  // Global platform-wide stats (always calculated over the entire dataset, unaffected by pickers)
  const stats = useMemo(() => {
    const totalBooks = booksList.length;
    const totalCategories = new Set(booksList.map((b) => b.type)).size;
    const totalDownloads = booksList.reduce((acc, b) => acc + b.downloads, 0);
    const totalViews = booksList.reduce((acc, b) => acc + b.views, 0);

    return {
      totalBooks,
      totalCategories,
      totalDownloads: totalDownloads.toLocaleString('en-IN'),
      totalViews: totalViews.toLocaleString('en-IN'),
    };
  }, [booksList]);

  // Filtering Logic: Tab + Semester + Degree + Search
  const filteredBooks = useMemo(() => {
    let rows = activeTab === 'My Uploads' ? booksList.filter((b) => b.uploadedByCurrentAdmin) : booksList;
    
    // Filter by selectedSemester (since semesters is an array)
    rows = rows.filter((b) => b.semesters && b.semesters.includes(selectedSemester));
    
    // Filter by selectedDegree (degree === selectedDegree or degree === 'all')
    if (selectedDegree !== 'all') {
      rows = rows.filter((b) => b.degree === selectedDegree || b.degree === 'all');
    }

    // Search query filter (by title)
    if (searchTerm.trim()) {
      const query = searchTerm.trim().toLowerCase();
      rows = rows.filter((b) => b.title.toLowerCase().includes(query));
    }
    
    return rows;
  }, [booksList, activeTab, selectedSemester, selectedDegree, searchTerm]);

  // Pagination chunking
  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const paginatedBooks = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredBooks.slice(startIdx, startIdx + pageSize);
  }, [filteredBooks, currentPage]);

  // Archive / Restore action handlers
  const handleToggleArchive = (bookId) => {
    setBooksList((prevList) =>
      prevList.map((b) => {
        if (b.id === bookId) {
          const isArchived = b.status === 'archived';
          const newStatus = isArchived ? 'active' : 'archived';
          showToast(
            isArchived ? `Book restored: ${b.title}` : `Book archived: ${b.title}`,
            isArchived ? 'success' : 'error'
          );
          return { ...b, status: newStatus };
        }
        return b;
      })
    );
  };

  // Add Book handler from modal
  const handleAddBook = (newBook) => {
    setBooksList((prevList) => [newBook, ...prevList]);
  };

  // Actions menu builder for kebab menus
  const getBookActions = (row) => {
    const isArchived = row.status === 'archived';
    return [
      {
        label: 'View Details',
        icon: Eye,
        onClick: () => setSelectedPreviewBook(row),
      },
      {
        label: 'Edit Info',
        icon: Pencil,
        onClick: () => showToast('Edit book details coming soon'),
      },
      {
        label: isArchived ? 'Restore Book' : 'Archive Book',
        icon: isArchived ? RefreshCw : Archive,
        onClick: () => handleToggleArchive(row.id),
        tone: isArchived ? 'default' : 'danger',
      },
    ];
  };

  return (
    <div className="space-y-4 flex flex-col min-h-[calc(100vh-7rem)]">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium text-ink">Books & Resources</h1>
          <p className="text-sm text-text-secondary mt-1">Manage books, casebooks and learning resources.</p>
        </div>
        <button
          onClick={() => setAddBookOpen(true)}
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors shadow-sm"
        >
          + Add Book
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-surface border border-border rounded-xl flex flex-col shadow-sm flex-1">
        
        {/* Tabs & Search/Filter row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 pt-4 border-b border-border pb-3">
          <TabList tabs={['All Books', 'My Uploads']} activeTab={activeTab} onChange={setActiveTab} />
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-none">
              <SearchInput placeholder="Search books..." value={searchTerm} onChange={setSearchTerm} />
            </div>
            <button
              onClick={() => setFiltersModalOpen(true)}
              className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-text-secondary hover:bg-paper transition-colors shrink-0"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>
        </div>

        {/* 4 StatCards Row (Always GLOBAL totals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border-b border-border bg-paper/10">
          <StatCard label="Total Books" value={stats.totalBooks} icon={BookOpen} iconColorToken="neutral" />
          <StatCard label="Total Categories" value={stats.totalCategories} icon={Tag} iconColorToken="neutral" />
          <StatCard label="Total Downloads" value={stats.totalDownloads} icon={Download} iconColorToken="teal" />
          <StatCard label="Total Views" value={stats.totalViews} icon={Eye} iconColorToken="violet" />
        </div>

        {/* Hierarchy Pickers: Semester & Degree */}
        <div className="p-4 border-b border-border bg-paper/5 space-y-4">
          {/* Scrollable Semester pills */}
          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
              Select Semester
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((sem) => (
                <button
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className={`flex-shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                    selectedSemester === sem
                      ? 'bg-ink border-ink text-white shadow-sm'
                      : 'bg-surface border-border text-text-secondary hover:border-gray-300'
                  }`}
                >
                  Sem {sem}
                </button>
              ))}
            </div>
          </div>

          {/* Degree Tabs selection */}
          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
              Filter by Degree
            </label>
            <div>
              <DegreeTabs
                activeDegree={selectedDegree}
                onChange={setSelectedDegree}
                includeAllOption
              />
            </div>
          </div>
        </div>

        {/* Book Cards Grid */}
        <div className="p-4 flex-1 flex flex-col justify-between">
          {filteredBooks.length === 0 ? (
            <div className="py-12 border border-dashed border-border rounded-xl flex flex-col items-center justify-center">
              <EmptyState
                icon={BookOpen}
                title="No learning resources"
                description={`No resources found matching Semester ${selectedSemester} under ${selectedDegree === 'all' ? 'All Degrees' : selectedDegree.toUpperCase()}.`}
              />
              <button
                onClick={() => setAddBookOpen(true)}
                className="mt-4 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors shadow-sm"
              >
                + Add Book for Sem {selectedSemester}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {paginatedBooks.map((book) => (
                  <AdminBookCard
                    key={book.id}
                    book={book}
                    onClick={() => setSelectedPreviewBook(book)}
                    actions={getBookActions(book)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                totalPages={totalPages}
                totalItems={filteredBooks.length}
                pageSize={pageSize}
              />
            </>
          )}
        </div>
      </div>

      {/* Add Book Modal (Pre-filled to current page filters) */}
      <AddBookModal
        isOpen={addBookOpen}
        onClose={() => setAddBookOpen(false)}
        onAdd={handleAddBook}
        defaultSemester={selectedSemester}
        defaultDegree={selectedDegree}
      />

      {/* Advanced Filters Modal placeholder */}
      <Modal
        isOpen={filtersModalOpen}
        onClose={() => setFiltersModalOpen(false)}
        title="Filter Options"
        footer={
          <button
            onClick={() => setFiltersModalOpen(false)}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
          >
            Close
          </button>
        }
      >
        <div className="text-center py-6">
          <SlidersHorizontal size={28} className="text-text-muted mx-auto mb-2" />
          <p className="text-sm font-medium text-ink">More filter options coming soon</p>
          <p className="text-xs text-text-secondary mt-1">
            Degree and Semester filters are readily accessible on the Dashboard filters row.
          </p>
        </div>
      </Modal>

      {/* Read-Only Book details Modal */}
      <Modal
        isOpen={!!selectedPreviewBook}
        onClose={() => setSelectedPreviewBook(null)}
        title="Book Metadata Details"
        footer={
          <button
            onClick={() => setSelectedPreviewBook(null)}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
          >
            Close
          </button>
        }
      >
        {selectedPreviewBook && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-3">
              <div className="p-3 bg-neutral-bg text-neutral rounded-lg">
                <BookOpen size={24} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-ink leading-snug">{selectedPreviewBook.title}</h3>
                <p className="text-xs text-text-secondary mt-0.5">ID: {selectedPreviewBook.id}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Degree Tag</span>
                <Badge
                  tone={selectedPreviewBook.degree === 'all' ? 'neutral' : selectedPreviewBook.degree}
                  label={selectedPreviewBook.degree === 'all' ? 'All Degrees' : selectedPreviewBook.degree.toUpperCase()}
                />
              </div>

              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Type</span>
                <span className="inline-block border border-border bg-paper/20 rounded-full px-2.5 py-0.5 text-xs text-text-secondary font-medium">
                  {selectedPreviewBook.type}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Semester Access</span>
                <span className="font-semibold text-ink">
                  {selectedPreviewBook.semesters.map((s) => `Sem ${s}`).join(', ')}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Added On</span>
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <Calendar size={14} className="text-text-muted" /> {formatDate(selectedPreviewBook.addedOn)}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Uploader</span>
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <User size={14} className="text-text-muted" />{' '}
                  {selectedPreviewBook.uploadedByCurrentAdmin ? 'You (Current Admin)' : 'System Administrator'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-text-muted uppercase tracking-wider block font-medium">Status</span>
                <Badge
                  tone={selectedPreviewBook.status === 'active' ? 'success' : 'neutral'}
                  label={selectedPreviewBook.status === 'active' ? 'Active' : 'Archived'}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div className="p-3 bg-teal-bg/30 text-center rounded-lg border border-teal/10">
                <p className="text-xl font-bold text-teal">{selectedPreviewBook.downloads}</p>
                <p className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mt-0.5">Downloads</p>
              </div>
              <div className="p-3 bg-violet-bg/30 text-center rounded-lg border border-violet/10">
                <p className="text-xl font-bold text-violet">{selectedPreviewBook.views}</p>
                <p className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mt-0.5">Views</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
