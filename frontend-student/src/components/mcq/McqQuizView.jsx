import React, { useState } from 'react';
import { useStudentData } from '../../context/StudentDataContext';
import { mockMcqSets } from '../../mock/mockMcqSets';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, BookOpen } from 'lucide-react';
import Badge from '../ui/Badge';

export default function McqQuizView({ setId, onExit }) {
  const set = mockMcqSets[setId];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
  const [showResults, setShowResults] = useState(false);
  const { recordMcqResult } = useStudentData();

  if (!set) {
    return (
      <div className="p-6 text-center space-y-4 bg-surface border border-border rounded-xl">
        <p className="text-text-secondary font-medium">MCQ Set not found.</p>
        <button onClick={onExit} className="btn-primary py-2 px-4">
          Back to Books
        </button>
      </div>
    );
  }

  const currentQuestion = set.questions[currentIndex];
  const isLast = currentIndex === set.questions.length - 1;

  function selectAnswer(optionIndex) {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  }

  function handleNext() {
    if (isLast) {
      const score = set.questions.filter((q) => answers[q.id] === q.correctIndex).length;
      recordMcqResult(setId, score, set.questions.length);
      setShowResults(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  if (showResults) {
    const score = set.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const percentage = Math.round((score / set.questions.length) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Results Hero Header */}
        <div className="bg-surface border border-border rounded-xl shadow-sm p-6 text-center space-y-4">
          <Badge tone={percentage >= 70 ? 'success' : percentage >= 50 ? 'warning' : 'neutral'} label={`${percentage}% Score`} />
          <h2 className="text-2xl font-semibold text-ink">{set.title} — Completed</h2>
          <p className="text-sm text-text-secondary">
            You scored <span className="font-semibold text-ink">{score}</span> out of{' '}
            <span className="font-semibold text-ink">{set.questions.length}</span> questions.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setAnswers({});
                setCurrentIndex(0);
                setShowResults(false);
              }}
              className="btn-secondary py-2 px-4 inline-flex items-center gap-1.5"
            >
              <RotateCcw size={15} /> Retake Quiz
            </button>
            <button onClick={onExit} className="btn-primary py-2 px-4 inline-flex items-center gap-1.5">
              <BookOpen size={15} /> Back to Books
            </button>
          </div>
        </div>

        {/* Detailed Review Checklist */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-ink pl-1">Review Questions</h3>
          {set.questions.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correctIndex;

            return (
              <div key={q.id} className="bg-surface border border-border rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-text-secondary shrink-0 mt-0.5">
                    Q{idx + 1}.
                  </span>
                  <p className="text-sm font-medium text-ink flex-1 leading-relaxed">
                    {q.question}
                  </p>
                  {isCorrect ? (
                    <span className="flex items-center gap-1 text-success text-xs font-semibold shrink-0">
                      <CheckCircle2 size={16} /> Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-warning text-xs font-semibold shrink-0">
                      <XCircle size={16} /> Incorrect
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = userAnswer === oIdx;
                    const isCorrectOption = q.correctIndex === oIdx;

                    let borderClass = 'border-border bg-surface';
                    let textClass = 'text-text-secondary';

                    if (isCorrectOption) {
                      borderClass = 'border-success/30 bg-success-bg/20';
                      textClass = 'text-success font-medium';
                    } else if (isSelected) {
                      borderClass = 'border-warning/30 bg-warning-bg/20';
                      textClass = 'text-warning font-medium';
                    }

                    return (
                      <div
                        key={oIdx}
                        className={`border rounded-lg px-3.5 py-2.5 text-xs ${borderClass} ${textClass}`}
                      >
                        {opt}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <div className="bg-paper border border-border/50 rounded-lg p-3 mt-3 text-xs leading-relaxed text-text-secondary">
                  <span className="font-semibold text-ink block mb-1">Explanation:</span>
                  {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-surface border border-border rounded-xl shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <button
          onClick={onExit}
          className="text-xs text-text-secondary hover:text-ink font-medium inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Exit Quiz
        </button>
        <span className="text-xs text-text-secondary font-medium uppercase tracking-wider">
          {set.system}
        </span>
      </div>

      {/* Progress */}
      <div>
        <div className="flex items-center justify-between text-xs text-text-secondary mb-2 font-medium">
          <span>
            Question <span className="text-ink font-semibold">{currentIndex + 1}</span> of{' '}
            <span className="text-ink">{set.questions.length}</span>
          </span>
          <span>{Math.round(((currentIndex + 1) / set.questions.length) * 100)}% Complete</span>
        </div>
        <div className="h-1.5 bg-paper rounded-full overflow-hidden border border-border/40">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / set.questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="space-y-4">
        <p className="text-base font-semibold text-ink leading-snug">{currentQuestion.question}</p>
        <div className="space-y-2">
          {currentQuestion.options.map((opt, i) => {
            const isSelected = answers[currentQuestion.id] === i;
            return (
              <button
                key={i}
                onClick={() => selectAnswer(i)}
                className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-all focus:outline-none ${
                  isSelected
                    ? 'border-brand bg-brand-bg text-brand font-medium shadow-sm'
                    : 'border-border hover:bg-paper text-text-secondary'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer controls */}
      <div className="flex justify-between items-center pt-4 border-t border-border">
        <button
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((idx) => idx - 1)}
          className="btn-secondary py-2 px-4 text-xs font-medium disabled:opacity-40 disabled:pointer-events-none"
        >
          Previous
        </button>
        <button
          disabled={answers[currentQuestion.id] === undefined}
          className="btn-primary py-2 px-5 text-xs font-medium disabled:opacity-45"
          onClick={handleNext}
        >
          {isLast ? 'Finish Quiz' : 'Next Question'}
        </button>
      </div>
    </div>
  );
}
