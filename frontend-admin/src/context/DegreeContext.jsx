import { createContext, useContext, useState } from 'react';

const DegreeContext = createContext(null);

export function DegreeProvider({ children }) {
  const [degree, setDegree] = useState('mbbs');
  return (
    <DegreeContext.Provider value={{ degree, setDegree }}>
      {children}
    </DegreeContext.Provider>
  );
}

export function useDegree() {
  const ctx = useContext(DegreeContext);
  if (!ctx) throw new Error('useDegree must be used inside DegreeProvider');
  return ctx;
}
