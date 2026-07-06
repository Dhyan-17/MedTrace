import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { mockCases } from '../../mock/mockCases';

const BODY_SYSTEMS = [
  'Respiratory System',
  'Cardiovascular',
  'ENT',
  'Endocrine',
  'Gastrointestinal',
  'Musculoskeletal',
];

export default function NewDiscussionModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [system, setSystem] = useState('');
  const [linkedCaseId, setLinkedCaseId] = useState('');
  const [body, setBody] = useState('');

  const isFormValid = title.trim() && system && body.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    // Find linked case details if selected
    let linkedCase = null;
    if (linkedCaseId) {
      const found = mockCases.find((c) => c.id === linkedCaseId);
      if (found) {
        linkedCase = { id: found.id, title: found.title };
      }
    }

    const newDisc = {
      id: `DISC-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      linkedCase,
      system,
      body: body.trim(),
      authorId: 'MBBS-2023-0007', // Karan Mehta
      authorName: 'Dr. Karan Mehta',
      degree: 'mbbs',
      replyCount: 0,
      lastActivity: new Date().toISOString().split('T')[0],
      isFollowing: true,
    };

    onCreate(newDisc);
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setSystem('');
    setLinkedCaseId('');
    setBody('');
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
        Post Discussion
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Discussion" footer={footer}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="label">Discussion Title</label>
          <input
            type="text"
            className="input"
            placeholder="What is your query or case insight?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Body System */}
        <div>
          <label className="label">Body System</label>
          <select
            className="input"
            value={system}
            onChange={(e) => setSystem(e.target.value)}
            required
          >
            <option value="">Select system...</option>
            {BODY_SYSTEMS.map((sys) => (
              <option key={sys} value={sys}>
                {sys}
              </option>
            ))}
          </select>
        </div>

        {/* Optional Linked Case */}
        <div>
          <label className="label">Link to a Case (Optional)</label>
          <select
            className="input"
            value={linkedCaseId}
            onChange={(e) => setLinkedCaseId(e.target.value)}
          >
            <option value="">Select case to link...</option>
            {mockCases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.id})
              </option>
            ))}
          </select>
        </div>

        {/* Body Text */}
        <div>
          <label className="label">Discussion Body</label>
          <textarea
            className="input h-28 resize-none"
            placeholder="Provide context, findings, or questions you'd like to discuss..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </div>
      </form>
    </Modal>
  );
}
