import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { formatRelativeTime } from '../../data/defaults';
import type { TimerStats } from '../../types';

interface TimerAppProps {
  stats: TimerStats;
  onCompleteSession: (minutes: number) => void;
}

const PRESETS = [
  { id: 'focus-25', label: 'Focus 25', minutes: 25, isBreak: false },
  { id: 'short-15', label: 'Short 15', minutes: 15, isBreak: false },
  { id: 'deep-50', label: 'Deep 50', minutes: 50, isBreak: false },
  { id: 'break-5', label: 'Break 5', minutes: 5, isBreak: true },
];

function playFinishChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.72);
  } catch {
    // Audio playback unavailable in this environment
  }
}

export function TimerApp({ stats, onCompleteSession }: TimerAppProps) {
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [activePresetLabel, setActivePresetLabel] = useState('Focus session');
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [customInput, setCustomInput] = useState('20');
  const completedRef = useRef(false);

  const totalSeconds = selectedMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  const handleFinish = useCallback(() => {
    setRunning(false);
    setFinished(true);
    if (!completedRef.current) {
      completedRef.current = true;
      if (soundEnabled) playFinishChime();
      if (!isBreak) onCompleteSession(selectedMinutes);
    }
  }, [isBreak, onCompleteSession, selectedMinutes, soundEnabled]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(handleFinish, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, handleFinish]);

  const selectPreset = (minutes: number, label: string, breakMode: boolean) => {
    setRunning(false);
    setFinished(false);
    completedRef.current = false;
    setSelectedMinutes(minutes);
    setActivePresetLabel(breakMode ? 'Short break' : `${label.split(' ')[0]} session`);
    setIsBreak(breakMode);
    setSecondsLeft(minutes * 60);
  };

  const applyCustomMinutes = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(1, Math.min(180, Math.round(Number(customInput) || 25)));
    setCustomInput(String(parsed));
    selectPreset(parsed, `Custom ${parsed}`, false);
  };

  const toggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60);
      setFinished(false);
      completedRef.current = false;
      setRunning(true);
      return;
    }
    setFinished(false);
    setRunning((r) => !r);
  };

  const resetTimer = () => {
    setRunning(false);
    setFinished(false);
    completedRef.current = false;
    setSecondsLeft(selectedMinutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-10 flex flex-col items-center justify-center">
        <div className="inline-flex flex-wrap justify-center items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 mb-8">
          {PRESETS.map((preset) => {
            const active =
              selectedMinutes === preset.minutes && isBreak === preset.isBreak;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.minutes, preset.label, preset.isBreak)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-60 h-60 flex items-center justify-center mb-8">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 240 240"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="stroke-blue-700 dark:stroke-blue-500 transition-[stroke-dashoffset] duration-300 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-5xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
              {mins}:{secs}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {finished ? 'Session complete' : running ? activePresetLabel : 'Ready to start'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleRun}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : finished ? 'Restart' : 'Start timer'}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            aria-label="Reset timer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute finish chime' : 'Enable finish chime'}
            className="p-2.5 rounded-lg text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="lg:col-span-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Custom duration
          </h3>
          <form onSubmit={applyCustomMinutes} className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={180}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              aria-label="Custom minutes"
              className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
            />
            <span className="text-sm text-slate-500 dark:text-slate-400 mr-auto">minutes</span>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Set
            </button>
          </form>
        </div>

        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Session log
          </h3>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Completed sessions</dt>
              <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                {stats.completedSessions}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Focused minutes</dt>
              <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                {stats.totalMinutes} min
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Last finished</dt>
              <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {stats.lastSessionAt ? formatRelativeTime(stats.lastSessionAt) : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
