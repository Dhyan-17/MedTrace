import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { useToast } from '../ui/Toast';

export default function AddStudentModal({ isOpen, onClose, defaultDegree = 'mbbs' }) {
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [degree, setDegree] = useState(defaultDegree);
  const [enrolledSemester, setEnrolledSemester] = useState('7');
  const [phone, setPhone] = useState('');

  // Reset inputs when opened
  useEffect(() => {
    if (isOpen) {
      setFullName('');
      setEmail('');
      setDegree(defaultDegree);
      setEnrolledSemester('7');
      setPhone('');
    }
  }, [isOpen, defaultDegree]);

  const isValid = fullName.trim() !== '' && email.trim() !== '' && email.includes('@');

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!isValid) return;

    console.log('Add Student Form Values:', {
      fullName,
      email,
      degree,
      enrolledSemester: parseInt(enrolledSemester, 10),
      phone: phone || null,
    });

    showToast('Student added successfully');
    onClose();
  };

  const footer = (
    <>
      <button type="button" onClick={onClose} className="btn-secondary py-2">
        Cancel
      </button>
      <button
        type="button"
        disabled={!isValid}
        onClick={handleSubmit}
        className="btn-primary py-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add Student
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Student" footer={footer}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="label">Full Name</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Dr. Aryan Shah"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="label">Email Address</label>
          <input
            type="email"
            className="input"
            placeholder="e.g. student@caselog.ai"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Degree & Semester group */}
        <div className="grid grid-cols-2 gap-4">
          {/* Degree */}
          <div>
            <label className="label">Degree Program</label>
            <select
              className="input appearance-none pr-9 bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%25238B928C%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_8px_center] bg-no-repeat"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
            >
              <option value="mbbs">MBBS</option>
              <option value="bams">BAMS</option>
              <option value="bhms">BHMS</option>
            </select>
          </div>

          {/* Enrolled Semester */}
          <div>
            <label className="label">Enrolled Semester</label>
            <select
              className="input appearance-none pr-9 bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%25238B928C%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_8px_center] bg-no-repeat"
              value={enrolledSemester}
              onChange={(e) => setEnrolledSemester(e.target.value)}
            >
              <option value="7">Semester 7</option>
              <option value="8">Semester 8</option>
              <option value="9">Semester 9</option>
            </select>
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="label">Phone Number (Optional)</label>
          <input
            type="tel"
            className="input"
            placeholder="e.g. +91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
