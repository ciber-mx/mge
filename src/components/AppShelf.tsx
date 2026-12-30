import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Calculator,
  CheckSquare,
  Clock,
  FileText,
  Globe,
  Pin,
  Plus,
  Search,
  Timer,
  Trash2,
} from 'lucide-react';
import { BANNER_IMAGE_PATH, BUILT_IN_APPS } from '../data/defaults';
import type {
  AppCategory,
  BuiltInAppId,
  CustomShortcut,
  NoteItem,
  TaskItem,
  TimerStats,
  WorldClockCity,
} from '../types';

interface AppShelfProps {
  mode: 'home' | 'pinned';
  pinnedAppIds: string[];
  shortcuts: CustomShortcut[];
  notes: NoteItem[];
  tasks: TaskItem[];
  timerStats: TimerStats;
  cities: WorldClockCity[];
  onOpenBuiltIn: (id: BuiltInAppId) => void;
  onTogglePinApp: (id: string) => void;
  onTogglePinShortcut: (id: string) => void;
  onDeleteShortcut: (id: string) => void;
  onOpenAddShortcut: () => void;
}

const APP_ICONS: Record<BuiltInAppId, React.ComponentType<{ className?: string }>> = {
  notes: FileText,
  tasks: CheckSquare,
  timer: Timer,
  calculator: Calculator,
  converter: ArrowLeftRight,
  clock: Clock,
};

type FilterValue = 'All' | AppCategory;
const FILTERS: FilterValue[] = ['All', 'Productivity', 'Utilities', 'Time', 'Custom'];

export function AppShelf({
  mode,
  pinnedAppIds,
  shortcuts,
  notes,
  tasks,
  timerStats,
  cities,
  onOpenBuiltIn,
  onTogglePinApp,
  onTogglePinShortcut,
  onDeleteShortcut,
  onOpenAddShortcut,
}: AppShelfProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FilterValue>('All');
  const [bannerFailed, setBannerFailed] = useState(false);

  const openTaskCount = tasks.filter((t) => !t.done).length;

  const builtInMeta = (id: BuiltInAppId): string => {
    switch (id) {
      case 'notes':
        return `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`;
      case 'tasks':
        return `${openTaskCount} open`;
      case 'timer':
        return `${timerStats.completedSessions} sessions`;
      case 'calculator':
        return 'Keyboard ready';
      case 'converter':
        return '5 unit sets';
      case 'clock':
        return `${cities.length} ${cities.length === 1 ? 'city' : 'cities'}`;
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBuiltIn = useMemo(() => {
    return BUILT_IN_APPS.filter((app) => {
      if (mode === 'pinned' && !pinnedAppIds.includes(app.id)) return false;
      if (categoryFilter !== 'All' && app.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return (
        app.name.toLowerCase().includes(normalizedQuery) ||
        app.description.toLowerCase().includes(normalizedQuery) ||
        app.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [mode, pinnedAppIds, categoryFilter, normalizedQuery]);

  const filteredShortcuts = useMemo(() => {
    return shortcuts.filter((sc) => {
      if (mode === 'pinned' && !sc.pinned) return false;
      if (categoryFilter !== 'All' && sc.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return (
        sc.name.toLowerCase().includes(normalizedQuery) ||
        sc.description.toLowerCase().includes(normalizedQuery) ||
        sc.url.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [mode, shortcuts, categoryFilter, normalizedQuery]);

  const totalShown = filteredBuiltIn.length + filteredShortcuts.length;

  return (
    <div className="space-y-8">
      {mode === 'home' ? (
        <section className="relative rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-900 min-h-[210px] sm:min-h-[236px] flex items-end">
          {!bannerFailed ? (
            <img
              src={BANNER_IMAGE_PATH}
              alt="Minimalist stone desk with pen, wooden ruler, and notebooks in soft morning light"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-300/40 dark:from-slate-900 dark:via-slate-800 dark:to-slate-950"
              aria-hidden="true"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/15 dark:from-slate-950/92 dark:via-slate-950/75 dark:to-slate-950/25"
            aria-hidden="true"
          />
          <div className="relative z-10 p-6 sm:p-8 max-w-xl">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight mb-2.5">
              Everyday apps, all in one quiet desk
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Open built-in utilities right here or pin shortcuts to the web tools you reach for
              every day.
            </p>
          </div>
        </section>
      ) : (
        <section className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Pinned apps
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your favorites for one-click access from the shelf.
          </p>
        </section>
      )}

      {mode === 'home' && (
        <section
          aria-label="Workspace summary"
          className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 dark:border-slate-800 py-5 gap-y-5 divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800"
        >
          <div className="pr-4 lg:pr-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Open tasks</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {openTaskCount}
            </p>
          </div>
          <div className="lg:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Saved notes</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {notes.length}
            </p>
          </div>
          <div className="pr-4 lg:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Focused minutes</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {timerStats.totalMinutes}
            </p>
          </div>
          <div className="lg:pl-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Saved shortcuts</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {shortcuts.length}
            </p>
          </div>
        </section>
      )}

      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search apps and shortcuts"
              aria-label="Search apps and shortcuts"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
            />
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 w-fit">
            {FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {totalShown === 0 ? (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
              {mode === 'pinned' && !normalizedQuery && categoryFilter === 'All'
                ? 'No pinned apps yet'
                : 'No matching apps found'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
              {mode === 'pinned' && !normalizedQuery && categoryFilter === 'All'
                ? 'Click the pin icon on any app or web shortcut to keep it right here.'
                : 'Try another search term, switch category, or add a new web shortcut.'}
            </p>
            <button
              type="button"
              onClick={onOpenAddShortcut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add shortcut
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredBuiltIn.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Built-in apps
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {filteredBuiltIn.length} ready
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredBuiltIn.map((app) => {
                    const Icon = APP_ICONS[app.id];
                    const isPinned = pinnedAppIds.includes(app.id);
                    return (
                      <div
                        key={app.id}
                        className="group relative border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenBuiltIn(app.id)}
                          className="text-left p-5 flex-1 flex flex-col gap-4 rounded-xl"
                        >
                          <div className="flex items-start justify-between gap-3 pr-8">
                            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 flex items-center justify-center transition-colors shrink-0">
                              <Icon className="w-5 h-5" />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                              {app.name}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                              {app.description}
                            </p>
                          </div>

                          <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span>
                              {app.category} · {builtInMeta(app.id)}
                            </span>
                            <span className="font-mono text-slate-400 dark:text-slate-500">
                              Key {app.shortcutKey}
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePinApp(app.id)}
                          aria-label={isPinned ? `Unpin ${app.name}` : `Pin ${app.name}`}
                          className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${
                            isPinned
                              ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredShortcuts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Web shortcuts
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenAddShortcut}
                    className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    Add another
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredShortcuts.map((sc) => {
                    let host = sc.url;
                    try {
                      host = new URL(sc.url).hostname.replace(/^www\./, '');
                    } catch {
                      // keep raw url
                    }
                    return (
                      <div
                        key={sc.id}
                        className="group border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors p-5 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <a
                            href={sc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3 min-w-0 flex-1"
                          >
                            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                              <Globe className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate transition-colors">
                                  {sc.name}
                                </h3>
                                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {sc.description}
                              </p>
                            </div>
                          </a>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onTogglePinShortcut(sc.id)}
                              aria-label={sc.pinned ? `Unpin ${sc.name}` : `Pin ${sc.name}`}
                              className={`p-1.5 rounded-lg transition-colors ${
                                sc.pinned
                                  ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteShortcut(sc.id)}
                              aria-label={`Remove ${sc.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{sc.category}</span>
                          <span className="font-mono truncate max-w-[160px]">{host}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
