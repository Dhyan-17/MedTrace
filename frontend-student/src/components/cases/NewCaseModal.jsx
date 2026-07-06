import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { CASE_SYSTEMS_BY_DEGREE } from '../../constants/caseCategories';

export default function NewCaseModal({ isOpen, onClose, onCreate }) {
  const { student } = useAuth();
  const [title, setTitle] = useState('');
  const [system, setSystem] = useState('');
  const [type, setType] = useState('');

  const degreeKey = (student?.degree || 'mbbs').toLowerCase();
  const systems = CASE_SYSTEMS_BY_DEGREE[degreeKey] || CASE_SYSTEMS_BY_DEGREE.mbbs;

  const isFormValid = title.trim() && system && type;
  const isPractice = student.caseLogAccessMode === 'practice';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    const newCase = {
      id: `CASE-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      system,
      type,
      accessMode: student.caseLogAccessMode,
      status: 'In Progress',
      lastUpdated: new Date().toISOString().split('T')[0],
      score: null,
      selfReviewed: false,
    };

    onCreate(newCase);
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setSystem('');
    setType('');
    onClose();
  };

  const footer = (
    <>
      <button onClick={handleClose} className="btn-secondary py-2 px-4">
        Cancel
      </button>
      <button
        onClick={handleSubmit}
        disabled={!isFormValid}
        className="btn-primary py-2 px-4"
      >
        Create Case
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Case" footer={footer}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Case Title */}
        <div>
          <label className="label">Case Title</label>
          <input
            type="text"
            className="input"
            placeholder="e.g., Acute Bronchitis Study"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* System */}
        <div>
          <label className="label">Body System</label>
          <select
            className="input"
            value={system}
            onChange={(e) => setSystem(e.target.value)}
            required
          >
            <option value="">Select system...</option>
            {systems.map((sys) => (
              <option key={sys} value={sys}>
                {sys}
              </option>
            ))}
          </select>
        </div>

        {/* Type */}
        <div>
          <label className="label">Case Type</label>
          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="">Select type...</option>
            <option value="simulated">Simulated Case</option>
            <option value="guided">Guided Case</option>
          </select>
        </div>

        {/* Muted helper text */}
        <div className="pt-2 text-xs text-text-secondary leading-relaxed bg-paper/50 p-3 rounded-lg border border-border/40">
          <p>
            This case will be logged under your current{' '}
            <span className={`font-medium ${isPractice ? 'text-violet' : 'text-teal'}`}>
              {isPractice ? 'Practice Mode' : 'Real Case Log'}
            </span>{' '}
            access, based on Semester {student.currentSemester}.
          </p>
        </div>
      </form>
    </Modal>
  );
}
