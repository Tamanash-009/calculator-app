export type Operator = '+' | '-' | '*' | '÷' | null;

export interface CalculatorState {
  currentOperand: string;
  previousOperand: string;
  operator: Operator;
  result: number | null;
}

export interface HistoryEntry {
  expression: string;
  result: string;
  timestamp: number;
}

export interface ButtonConfig {
  label: string;
  value: string;
  type: 'number' | 'operator' | 'action' | 'zero';
}