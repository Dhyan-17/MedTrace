import React, { useState, useEffect } from 'react';
import { Upload } from 'lucide-react';
import Modal from '../ui/Modal';
import { useToast } from '../ui/Toast';

export default function AddBookModal({ isOpen, onClose, onAdd, defaultSemester = 7, defaultDegree = 'mbbs' }) {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [degree, setDegree] = useState('mbbs');
  const [selectedSemesters, setSelectedSemesters] = useState([]);
  const [type, setType] = useState('Casebook');

  // Pre-fill fields whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDegree(defaultDegree === 'all' ? 'mbbs' : defaultDegree);
      setSelectedSemesters([defaultSemester]);
      setType('Casebook');
    }
  }, [isOpen, defaultSemester, defaultDegree]);

  const handleSemesterChange = (sem) => {
    setSelectedSemesters((prev) =>
      prev.includes(sem) ? prev.filter((s) => s !== sem) : [...prev, sem]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || selectedSemesters.length === 0) return;

    // Construct the new book object using semesters array
    const newBook = {
      id: `BOOK-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      degree,
      semesters: [...selectedSemesters].sort((a, b) => a - b),
      type,
      addedOn: new Date().toISOString().split('T')[0],
      downloads: 0,
      views: 0,
      status: 'active',
      uploadedByCurrentAdmin: true,
    };

    console.log('Book added:', newBook);
    onAdd(newBook);
    showToast('Book added successfully');
    
    // Reset form
    setTitle('');
    setDegree('mbbs');
    setSelectedSemesters([]);
    setType('Casebook');
    onClose();
  };

  const isFormInvalid = !title.trim() || selectedSemesters.length === 0;

  const footer = (
    <>
      <button
        type="button"
        onClick={onClose}
        className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-paper hover:text-ink transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        form="add-book-form"
        disabled={isFormInvalid}
        className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Add Book
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Book & Resource" footer={footer}>
      <form id="add-book-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">
            Book Title <span className="text-warning">*</span>
          </label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Clinical Casebook MBBS Vol. 2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Degree */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Target Degree</label>
          <select
            className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
          >
            <option value="mbbs">MBBS</option>
            <option value="bams">BAMS</option>
            <option value="bhms">BHMS</option>
            <option value="all">All Degrees</option>
          </select>
        </div>

        {/* Semester Access checkboxes (multi-select) */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">
            Semester Access <span className="text-warning">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((sem) => (
              <label key={sem} className="flex items-center gap-2 text-sm font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border text-ink focus:ring-ink"
                  checked={selectedSemesters.includes(sem)}
                  onChange={() => handleSemesterChange(sem)}
                />
                Sem {sem}
              </label>
            ))}
          </div>
        </div>

        {/* Resource Type */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Resource Type</label>
          <select
            className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="Casebook">Casebook</option>
            <option value="Reference">Reference</option>
            <option value="Guide">Guide</option>
            <option value="Notes">Notes</option>
            <option value="MCQ Set">MCQ Set</option>
          </select>
        </div>

        {/* Upload Placeholder */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Textbook File (PDF)</label>
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-paper/20 flex flex-col items-center justify-center">
            <Upload size={24} className="text-text-muted mb-2" />
            <p className="text-xs font-semibold text-ink">Drag and drop book file here, or click to browse</p>
            <p className="text-[10px] text-text-secondary mt-1">PDF format recommended (Max 25MB)</p>
            <span className="text-[9px] bg-warning-bg text-warning px-2 py-0.5 rounded-full mt-3 font-semibold">
              PDF Indexing Queue - Coming Soon
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
