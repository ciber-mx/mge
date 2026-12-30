import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Delete, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../../data/defaults';
import type { CalcHistoryEntry } from '../../types';

interface CalculatorAppProps {
  history: CalcHistoryEntry[];
  onChangeHistory: React.Dispatch<React.SetStateAction<CalcHistoryEntry[]>>;
}

function safeEvaluate(expression: string): number | null {
  const sanitized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');

  if (!sanitized || !/^[0-9+\-*/().%]+$/.test(sanitized)) return null;

  let index = 0;

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (index < sanitized.length) {
      const op = sanitized[index];
      if (op !== '+' && op !== '-') break;
      index++;
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (index < sanitized.length) {
      const op = sanitized[index];
      if (op !== '*' && op !== '/') break;
      index++;
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/') {
        if (right === 0) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseFactor(): number | null {
    let sign = 1;
    while (sanitized[index] === '+' || sanitized[index] === '-') {
      if (sanitized[index] === '-') sign *= -1;
      index++;
    }

    let value: number | null = null;

    if (sanitized[index] === '(') {
      index++;
      value = parseExpression();
      if (value === null || sanitized[index] !== ')') return null;
      index++;
    } else {
      const start = index;
      while (index < sanitized.length && /[0-9.]/.test(sanitized[index])) {
        index++;
      }
      const numStr = sanitized.slice(start, index);
      if (!numStr || (numStr.match(/\./g) ?? []).length > 1) return null;
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) return null;
      value = parsed;
    }

    while (sanitized[index] === '%') {
      value = value / 100;
      index++;
    }

    return sign * value;
  }

  const result = parseExpression();
  if (result === null || index !== sanitized.length || !Number.isFinite(result)) return null;
  return Number(result.toPrecision(12));
}

function formatNumber(val: number): string {
  if (Math.abs(val) >= 1e12 || (val !== 0 && Math.abs(val) < 1e-6)) {
    return val.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return String(val);
}

export function CalculatorApp({ history, onChangeHistory }: CalculatorAppProps) {
  const [expression, setExpression] = useState('');
  const [display, setDisplay] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const append = useCallback((token: string) => {
    setError(null);
    setExpression((prev) => {
      if (prev.length >= 48) return prev;
      const isOperator = ['+', '−', '×', '÷'].includes(token);
      if (isOperator && !prev) return `0 ${token} `;
      if (isOperator && /\s[+−×÷]\s$/.test(prev)) {
        return prev.slice(0, -3) + ` ${token} `;
      }
      if (isOperator) return `${prev} ${token} `;
      return prev + token;
    });
  }, []);

  const clearAll = useCallback(() => {
    setExpression('');
    setDisplay('0');
    setError(null);
  }, []);

  const backspace = useCallback(() => {
    setError(null);
    setExpression((prev) => {
      if (/\s[+−×÷]\s$/.test(prev)) return prev.slice(0, -3);
      return prev.slice(0, -1);
    });
  }, []);

  const evaluate = useCallback(() => {
    if (!expression.trim()) return;
    const value = safeEvaluate(expression);
    if (value === null) {
      setError('Check the expression syntax.');
      return;
    }
    const formatted = formatNumber(value);
    setDisplay(formatted);
    onChangeHistory((prev) => [
      {
        id: `calc-${Date.now()}`,
        expression: expression.trim(),
        result: formatted,
        timestamp: Date.now(),
      },
      ...prev.slice(0, 19),
    ]);
    setExpression(formatted);
    setError(null);
  }, [expression, onChangeHistory]);

  const toggleSign = useCallback(() => {
    if (!expression.trim()) return;
    const value = safeEvaluate(expression);
    if (value === null) return;
    const flipped = formatNumber(-value);
    setExpression(flipped);
    setDisplay(flipped);
  }, [expression]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (/^[0-9.()]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
      } else if (e.key === '+') {
        e.preventDefault();
        append('+');
      } else if (e.key === '-') {
        e.preventDefault();
        append('−');
      } else if (e.key === '*') {
        e.preventDefault();
        append('×');
      } else if (e.key === '/') {
        e.preventDefault();
        append('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        append('%');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        evaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clearAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [append, backspace, clearAll, evaluate]);

  const livePreview = expression ? safeEvaluate(expression) : null;

  const copyResult = async () => {
    const valueToCopy = livePreview !== null ? formatNumber(livePreview) : display;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const keys = [
    { label: 'C', action: clearAll, kind: 'util' as const },
    { label: '±', action: toggleSign, kind: 'util' as const },
    { label: '%', action: () => append('%'), kind: 'util' as const },
    { label: '÷', action: () => append('÷'), kind: 'op' as const },
    { label: '7', action: () => append('7'), kind: 'num' as const },
    { label: '8', action: () => append('8'), kind: 'num' as const },
    { label: '9', action: () => append('9'), kind: 'num' as const },
    { label: '×', action: () => append('×'), kind: 'op' as const },
    { label: '4', action: () => append('4'), kind: 'num' as const },
    { label: '5', action: () => append('5'), kind: 'num' as const },
    { label: '6', action: () => append('6'), kind: 'num' as const },
    { label: '−', action: () => append('−'), kind: 'op' as const },
    { label: '1', action: () => append('1'), kind: 'num' as const },
    { label: '2', action: () => append('2'), kind: 'num' as const },
    { label: '3', action: () => append('3'), kind: 'num' as const },
    { label: '+', action: () => append('+'), kind: 'op' as const },
    { label: '0', action: () => append('0'), kind: 'num' as const },
    { label: '.', action: () => append('.'), kind: 'num' as const },
    { label: 'del', action: backspace, kind: 'util' as const },
    { label: '=', action: evaluate, kind: 'eq' as const },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 flex flex-col gap-5">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-right min-h-[116px] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={copyResult}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
              {expression || 'Type or use keys'}
            </span>
          </div>
          <div className="text-4xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 tracking-tight truncate">
            {livePreview !== null ? formatNumber(livePreview) : display}
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-700 dark:text-red-400 -mt-2" role="alert">
            {error}
          </p>
        )}

        <div className="grid grid-cols-4 gap-2.5">
          {keys.map((key) => {
            let classes =
              'h-14 rounded-lg text-base font-medium font-mono tabular-nums transition-colors flex items-center justify-center ';
            if (key.kind === 'eq') {
              classes +=
                'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white';
            } else if (key.kind === 'op') {
              classes +=
                'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-400 font-semibold';
            } else if (key.kind === 'util') {
              classes +=
                'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300';
            } else {
              classes +=
                'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100';
            }
            return (
              <button
                key={key.label}
                type="button"
                onClick={key.action}
                aria-label={key.label === 'del' ? 'Backspace' : key.label === 'C' ? 'Clear' : key.label}
                className={classes}
              >
                {key.label === 'del' ? <Delete className="w-4 h-4" /> : key.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            History tape
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeHistory([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto max-h-[420px]">
          {history.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Completed calculations will appear here so you can click any result to reuse it.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setExpression(entry.result);
                      setDisplay(entry.result);
                    }}
                    className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span className="font-mono truncate">{entry.expression}</span>
                      <span className="tabular-nums shrink-0">{formatRelativeTime(entry.timestamp)}</span>
                    </div>
                    <div className="text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      = {entry.result}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
