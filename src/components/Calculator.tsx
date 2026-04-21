import { useState, useEffect, useRef } from 'react';
import type { HistoryEntry } from '../types/calculator';

interface DisplayProps {
  currentOperand: string;
  previousOperand: string;
  operator: string | null;
  error: string | null;
}

export function Display({ currentOperand, previousOperand, operator, error }: DisplayProps) {
  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [currentOperand]);

  const prevDisplay = previousOperand && operator ? `${previousOperand} ${operator}` : '';

  return (
    <div className="display">
      <div className="display__previous">{prevDisplay}</div>
      <div 
        ref={displayRef}
        className={`display__current ${error ? 'error' : ''}`}
      >
        {error || currentOperand}
      </div>
    </div>
  );
}

interface ButtonProps {
  label: string;
  className: string;
  onClick: () => void;
  children?: React.ReactNode;
}

export function Button({ label, className, onClick, children }: ButtonProps) {
  return (
    <button className={`btn ${className}`} onClick={onClick} aria-label={label}>
      {children || label}
    </button>
  );
}

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <button className="icon-btn" onClick={onToggle} aria-label="Toggle theme">
      {isDark ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

interface SoundToggleProps {
  isEnabled: boolean;
  onToggle: () => void;
}

export function SoundToggle({ isEnabled, onToggle }: SoundToggleProps) {
  return (
    <button className="icon-btn" onClick={onToggle} aria-label="Toggle sound">
      {isEnabled ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </button>
  );
}

interface HistoryPanelProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
}

export function HistoryPanel({ history, onSelect }: HistoryPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`history ${isOpen ? 'open' : ''}`}>
      <button 
        className={`history__toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>History ({history.length})</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div className={`history__list ${isOpen ? 'open' : ''}`}>
        {history.length === 0 ? (
          <div className="history__item">No calculations yet</div>
        ) : (
          history.map((entry) => (
            <div 
              key={entry.timestamp} 
              className="history__item"
              onClick={() => onSelect(entry)}
            >
              <span>=</span>
              {entry.expression} = {entry.result}
            </div>
          ))
        )}
      </div>
    </div>
  );
}