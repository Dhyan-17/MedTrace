import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const StudentDataContext = createContext(null);

export function StudentDataProvider({ children }) {
  const { student } = useAuth();
  const [data, setData] = useState({
    bookProgress: {},
    mcqResults: {},
  });

  // Load per-student state on mount or when student changes
  useEffect(() => {
    if (student?.id) {
      const stored = localStorage.getItem(`student_data_${student.id}`);
      if (stored) {
        try {
          setData(JSON.parse(stored));
        } catch (e) {
          console.error('Failed to parse student data', e);
          setData({ bookProgress: {}, mcqResults: {} });
        }
      } else {
        setData({ bookProgress: {}, mcqResults: {} });
      }
    } else {
      setData({ bookProgress: {}, mcqResults: {} });
    }
  }, [student]);

  // Save utility helper
  const save = (newData) => {
    setData(newData);
    if (student?.id) {
      localStorage.setItem(`student_data_${student.id}`, JSON.stringify(newData));
    }
  };

  const setBookProgress = (bookId, progress) => {
    const newData = {
      ...data,
      bookProgress: {
        ...data.bookProgress,
        [bookId]: progress,
      },
    };
    save(newData);
  };

  const recordMcqResult = (setId, score, total) => {
    const newData = {
      ...data,
      mcqResults: {
        ...data.mcqResults,
        [setId]: {
          score,
          total,
          timestamp: new Date().toISOString(),
        },
      },
    };
    save(newData);
  };

  return (
    <StudentDataContext.Provider value={{ data, setBookProgress, recordMcqResult }}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData() {
  const ctx = useContext(StudentDataContext);
  if (!ctx) {
    throw new Error('useStudentData must be used inside a StudentDataProvider');
  }
  return ctx;
}
