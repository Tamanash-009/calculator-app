import { useState, useEffect, useCallback, useRef } from 'react';
import { useCalculator } from './hooks/useCalculator';
import { Display, Button, ThemeToggle, SoundToggle, HistoryPanel } from './components/Calculator';
import type { HistoryEntry } from './types/calculator';
import './styles/calculator.css';

const BUTTON_LAYOUT = [
  ['C', '±', '⌫', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('calculator-theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('calculator-sound') !== 'false');
  const audioContextRef = useRef<AudioContext | null>(null);

  const calculator = useCalculator();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('calculator-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('calculator-sound', String(soundEnabled));
  }, [soundEnabled]);

  const playSound = useCallback(() => {
    if (!soundEnabled) return;
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }, [soundEnabled]);

  const getButtonClass = (value: string): string => {
    if (['÷', '×', '-', '+', '='].includes(value)) return 'btn--operator';
    if (['C', '⌫', '±'].includes(value)) return 'btn--action';
    if (value === '0') return 'btn--number btn--zero';
    return 'btn--number';
  };

  const handleButtonClick = (value: string) => {
    playSound();

    switch (value) {
      case 'C':
        calculator.clear();
        break;
      case '⌫':
        calculator.deleteLastChar();
        break;
      case '±':
        calculator.toggleNegative();
        break;
      case '÷':
        calculator.chooseOperator('÷');
        break;
      case '×':
        calculator.chooseOperator('*');
        break;
      case '-':
        calculator.chooseOperator('-');
        break;
      case '+':
        calculator.chooseOperator('+');
        break;
      case '=':
        calculator.performCompute();
        break;
      case '.':
        calculator.appendNumber('.');
        break;
      default:
        calculator.appendNumber(value);
    }
  };

  const handleHistorySelect = (entry: HistoryEntry) => {
    calculator.clear();
    calculator.appendNumber(entry.result);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    playSound();
    
    if (e.key >= '0' && e.key <= '9') {
      calculator.appendNumber(e.key);
    } else if (e.key === '.') {
      calculator.appendNumber('.');
    } else if (e.key === '+') {
      calculator.chooseOperator('+');
    } else if (e.key === '-') {
      calculator.chooseOperator('-');
    } else if (e.key === '*') {
      calculator.chooseOperator('*');
    } else if (e.key === '/') {
      e.preventDefault();
      calculator.chooseOperator('÷');
    } else if (e.key === 'Enter' || e.key === '=') {
      calculator.performCompute();
    } else if (e.key === 'Backspace') {
      calculator.deleteLastChar();
    } else if (e.key === 'Escape') {
      calculator.clear();
    }
  }, [calculator, playSound]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="calculator">
      <div className="calculator__header">
        <span className="calculator__title">Calculator</span>
        <div className="calculator__controls">
          <SoundToggle isEnabled={soundEnabled} onToggle={() => setSoundEnabled(!soundEnabled)} />
          <ThemeToggle isDark={isDark} onToggle={() => setIsDark(!isDark)} />
        </div>
      </div>

      <Display
        currentOperand={calculator.currentOperand}
        previousOperand={calculator.previousOperand}
        operator={calculator.operator}
        error={calculator.error}
      />

      <HistoryPanel history={calculator.history} onSelect={handleHistorySelect} />

      <div className="keypad">
        {BUTTON_LAYOUT.map((row, rowIndex) => (
          row.map((value, colIndex) => (
            <Button
              key={`${rowIndex}-${colIndex}`}
              label={value}
              className={getButtonClass(value)}
              onClick={() => handleButtonClick(value)}
            />
          ))
        ))}
      </div>
    </div>
  );
}

export default App;