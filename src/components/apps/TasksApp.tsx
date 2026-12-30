import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { TaskItem, TaskPriority } from '../../types';

interface TasksAppProps {
  tasks: TaskItem[];
  onChange: React.Dispatch<React.SetStateAction<TaskItem[]>>;
}

type TaskFilter = 'all' | 'active' | 'completed';

const DUE_OPTIONS = ['Today', 'Tomorrow', 'This week', 'Next week', 'No date'];
const PRIORITIES: TaskPriority[] = ['Low', 'Normal', 'High'];

export function TasksApp({ tasks, onChange }: TasksAppProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Normal');
  const [dueLabel, setDueLabel] = useState('Today');
  const [filter, setFilter] = useState<TaskFilter>('all');

  const activeCount = tasks.filter((t) => !t.done).length;
  const completedCount = tasks.length - activeCount;

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (filter === 'active') return !task.done;
      if (filter === 'completed') return task.done;
      return true;
    });
    const priorityRank: Record<TaskPriority, number> = { High: 0, Normal: 1, Low: 2 };
    return [...filtered].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (priorityRank[a.priority] !== priorityRank[b.priority]) {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }
      return b.createdAt - a.createdAt;
    });
  }, [tasks, filter]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    onChange((prev) => [
      {
        id: `task-${Date.now()}`,
        title: clean,
        done: false,
        priority,
        dueLabel,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setTitle('');
  };

  const toggleTask = (id: string) => {
    onChange((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: string) => {
    onChange((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    onChange((prev) => prev.filter((t) => !t.done));
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addTask}
        className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex flex-col md:flex-row gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task…"
          aria-label="New task title"
          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
        />
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Task priority"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-300 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} priority
              </option>
            ))}
          </select>
          <select
            value={dueLabel}
            onChange={(e) => setDueLabel(e.target.value)}
            aria-label="Task due date"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-300 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
          >
            {DUE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>
        </div>
      </form>

      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
            {(
              [
                ['all', `All (${tasks.length})`],
                ['active', `Active (${activeCount})`],
                ['completed', `Completed (${completedCount})`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  filter === value
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={clearCompleted}
              className="text-xs font-medium text-slate-600 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              Clear completed
            </button>
          )}
        </div>

        {visibleTasks.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-1">
              {filter === 'completed'
                ? 'No completed tasks yet'
                : filter === 'active'
                  ? 'All caught up'
                  : 'No tasks on your list'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filter === 'completed'
                ? 'Check off a task to see it listed here.'
                : 'Add a task above to plan your day.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? `Mark "${task.title}" active` : `Complete "${task.title}"`}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      task.done
                        ? 'bg-blue-700 border-blue-700 dark:bg-blue-600 dark:border-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-blue-600 dark:hover:border-blue-400'
                    }`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span
                        className={
                          !task.done && task.priority === 'High'
                            ? 'text-amber-700 dark:text-amber-400 font-medium'
                            : undefined
                        }
                      >
                        {task.priority} priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.dueLabel}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete "${task.title}"`}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
