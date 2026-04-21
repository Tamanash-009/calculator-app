import { useState, useCallback } from 'react';
import type { Operator, HistoryEntry } from '../types/calculator';

const MAX_HISTORY = 5;
const MAX_DISPLAY_LENGTH = 16;

export function useCalculator() {
  const [currentOperand, setCurrentOperand] = useState('0');
  const [previousOperand, setPreviousOperand] = useState('');
  const [operator, setOperator] = useState<Operator>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const clear = useCallback(() => {
    setCurrentOperand('0');
    setPreviousOperand('');
    setOperator(null);
    setWaitingForOperand(false);
    setError(null);
  }, []);

  const deleteLastChar = useCallback(() => {
    if (error) {
      clear();
      return;
    }
    setCurrentOperand((prev) => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  }, [error, clear]);

  const appendNumber = useCallback((num: string) => {
    if (error) clear();
    
    setCurrentOperand((prev) => {
      if (waitingForOperand) {
        setWaitingForOperand(false);
        return num;
      }
      if (prev === '0' && num !== '.') return num;
      if (prev.replace('.', '').length >= MAX_DISPLAY_LENGTH) return prev;
      if (num === '.' && prev.includes('.')) return prev;
      return prev + num;
    });
  }, [error, clear, waitingForOperand]);

  const performCompute = useCallback(() => {
    if (!operator || !previousOperand || error) return null;

    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);
    
    if (isNaN(prev) || isNaN(current)) {
      setError('Error');
      return null;
    }

    let result: number;
    switch (operator) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case '*':
        result = prev * current;
        break;
      case '÷':
        if (current === 0) {
          setError('Cannot divide by zero');
          return null;
        }
        result = prev / current;
        break;
      default:
        return null;
    }

    const expression = `${previousOperand} ${operator} ${currentOperand}`;
    const formattedResult = formatResult(result);
    
    setHistory((prev) => {
      const newEntry = { expression, result: formattedResult, timestamp: Date.now() };
      return [newEntry, ...prev].slice(0, MAX_HISTORY);
    });

    setCurrentOperand(formattedResult);
    setPreviousOperand('');
    setOperator(null);
    
    return result;
  }, [operator, previousOperand, currentOperand, error]);

  const chooseOperator = useCallback((op: Operator) => {
    if (error) clear();
    
    if (waitingForOperand) {
      setOperator(op);
      return;
    }

    if (operator && previousOperand && !waitingForOperand) {
      performCompute();
    }

    setOperator(op);
    setPreviousOperand(currentOperand);
    setWaitingForOperand(true);
  }, [error, clear, operator, previousOperand, currentOperand, waitingForOperand, performCompute]);

  const toggleNegative = useCallback(() => {
    if (error) clear();
    setCurrentOperand((prev) => {
      if (prev === '0') return prev;
      if (prev.startsWith('-')) return prev.slice(1);
      return '-' + prev;
    });
  }, [error]);

  return {
    currentOperand,
    previousOperand,
    operator,
    error,
    history,
    appendNumber,
    chooseOperator,
    performCompute,
    clear,
    deleteLastChar,
    toggleNegative,
  };
}

export function formatResult(num: number): string {
  if (!isFinite(num)) return 'Error';
  
  const str = num.toString();
  if (str.length <= MAX_DISPLAY_LENGTH) return str;
  
  const decimalPlaces = MAX_DISPLAY_LENGTH - Math.floor(Math.abs(num)).toString().length - 1;
  if (decimalPlaces > 0) {
    const rounded = parseFloat(num.toFixed(decimalPlaces));
    return rounded.toString();
  }
  
  return num.toExponential(4);
}