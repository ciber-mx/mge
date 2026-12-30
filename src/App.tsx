import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Calculator,
  CheckSquare,
  Clock,
  FileText,
  LayoutGrid,
  Menu,
  Moon,
  Pin,
  Plus,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { AddShortcutModal } from './components/AddShortcutModal';
import { AppShelf } from './components/AppShelf';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { ConverterApp } from './components/apps/ConverterApp';
import { NotesApp } from './components/apps/NotesApp';
import { TasksApp } from './components/apps/TasksApp';
import { TimerApp } from './components/apps/TimerApp';
import { WorldClockApp } from './components/apps/WorldClockApp';
import {
  BUILT_IN_APPS,
  INITIAL_CLOCKS,
  INITIAL_NOTES,
  INITIAL_PINNED_APPS,
  INITIAL_SHORTCUTS,
  INITIAL_TASKS,
  INITIAL_TIMER_STATS,
} from './data/defaults';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  BuiltInAppId,
  CalcHistoryEntry,
  CustomShortcut,
  NoteItem,
  TaskItem,
  TimerStats,
  WorkspaceView,
  WorldClockCity,
} from './types';

const NAV_ICONS: Record<BuiltInAppId, React.ComponentType<{ className?: string }>> = {
  notes: FileText,
  tasks: CheckSquare,
  timer: Timer,
  calculator: Calculator,
  converter: ArrowLeftRight,
  clock: Clock,
};

export default function App() {
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('deskset:darkMode', false);
  const [view, setView] = useState<WorkspaceView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shortcutModalOpen, setShortcutModalOpen] = useState(false);

  const [pinnedAppIds, setPinnedAppIds] = useLocalStorage<string[]>(
    'deskset:pinnedApps',
    INITIAL_PINNED_APPS
  );
  const [shortcuts, setShortcuts] = useLocalStorage<CustomShortcut[]>(
    'deskset:shortcuts',
    INITIAL_SHORTCUTS
  );
  const [notes, setNotes] = useLocalStorage<NoteItem[]>('deskset:notes', INITIAL_NOTES);
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('deskset:tasks', INITIAL_TASKS);
  const [timerStats, setTimerStats] = useLocalStorage<TimerStats>(
    'deskset:timerStats',
    INITIAL_TIMER_STATS
  );
  const [calcHistory, setCalcHistory] = useLocalStorage<CalcHistoryEntry[]>(
    'deskset:calcHistory',
    []
  );
  const [cities, setCities] = useLocalStorage<WorldClockCity[]>(
    'deskset:clocks',
    INITIAL_CLOCKS
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shortcutModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const match = BUILT_IN_APPS.find((a) => a.shortcutKey === e.key);
      if (match && (view === 'home' || view === 'pinned')) {
        e.preventDefault();
        setView(match.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutModalOpen, view]);

  const navigate = (next: WorkspaceView) => {
    setView(next);
    setMobileMenuOpen(false);
  };

  const togglePinApp = (id: string) => {
    setPinnedAppIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const togglePinShortcut = (id: string) => {
    setShortcuts((prev) =>
      prev.map((sc) => (sc.id === id ? { ...sc, pinned: !sc.pinned } : sc))
    );
  };

  const addShortcut = (data: Omit<CustomShortcut, 'id' | 'createdAt'>) => {
    setShortcuts((prev) => [
      {
        ...data,
        id: `shortcut-${Date.now()}`,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const deleteShortcut = (id: string) => {
    setShortcuts((prev) => prev.filter((sc) => sc.id !== id));
  };

  const completeTimerSession = (minutes: number) => {
    setTimerStats((prev) => ({
      completedSessions: prev.completedSessions + 1,
      totalMinutes: prev.totalMinutes + minutes,
      lastSessionAt: Date.now(),
    }));
  };

  const currentApp = BUILT_IN_APPS.find((a) => a.id === view);
  const pinnedTotal =
    pinnedAppIds.length + shortcuts.filter((sc) => sc.pinned).length;

  const breadcrumbLabel =
    view === 'home' ? 'All apps' : view === 'pinned' ? 'Pinned' : currentApp?.name ?? '';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Deskset
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Workspace">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              view === 'home'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              All apps
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {BUILT_IN_APPS.length + shortcuts.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('pinned')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              view === 'pinned'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Pin className="w-4 h-4 shrink-0" />
              Pinned
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {pinnedTotal}
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Utilities
          </p>
          {BUILT_IN_APPS.map((app) => {
            const Icon = NAV_ICONS[app.id];
            const active = view === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => navigate(app.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  {app.name}
                </span>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 shrink-0">
                  {app.shortcutKey}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
        >
          {darkMode ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
          {darkMode ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f7f9] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Deskset
              </button>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShortcutModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add shortcut
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {(view === 'home' || view === 'pinned') && (
            <AppShelf
              mode={view}
              pinnedAppIds={pinnedAppIds}
              shortcuts={shortcuts}
              notes={notes}
              tasks={tasks}
              timerStats={timerStats}
              cities={cities}
              onOpenBuiltIn={(id) => navigate(id)}
              onTogglePinApp={togglePinApp}
              onTogglePinShortcut={togglePinShortcut}
              onDeleteShortcut={deleteShortcut}
              onOpenAddShortcut={() => setShortcutModalOpen(true)}
            />
          )}

          {currentApp && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors mb-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to all apps
                  </button>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {currentApp.name}
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {currentApp.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => togglePinApp(currentApp.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 ${
                    pinnedAppIds.includes(currentApp.id)
                      ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  {pinnedAppIds.includes(currentApp.id) ? 'Pinned' : 'Pin app'}
                </button>
              </div>

              {view === 'notes' && <NotesApp notes={notes} onChange={setNotes} />}
              {view === 'tasks' && <TasksApp tasks={tasks} onChange={setTasks} />}
              {view === 'timer' && (
                <TimerApp stats={timerStats} onCompleteSession={completeTimerSession} />
              )}
              {view === 'calculator' && (
                <CalculatorApp history={calcHistory} onChangeHistory={setCalcHistory} />
              )}
              {view === 'converter' && <ConverterApp />}
              {view === 'clock' && (
                <WorldClockApp cities={cities} onChangeCities={setCities} />
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 mt-8">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Deskset — saved locally in your browser</span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors self-start sm:self-auto"
            >
              All apps
            </button>
          </div>
        </footer>
      </div>

      <AddShortcutModal
        isOpen={shortcutModalOpen}
        onClose={() => setShortcutModalOpen(false)}
        onSave={addShortcut}
      />
    </div>
  );
}
