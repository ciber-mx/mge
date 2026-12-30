import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../../data/defaults';
import type { NoteItem } from '../../types';

interface NotesAppProps {
  notes: NoteItem[];
  onChange: React.Dispatch<React.SetStateAction<NoteItem[]>>;
}

export function NotesApp({ notes, onChange }: NotesAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const activeNote =
    notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? notes[0] ?? null;

  const createNote = () => {
    const id = `note-${Date.now()}`;
    const newNote: NoteItem = {
      id,
      title: 'Untitled note',
      body: '',
      updatedAt: Date.now(),
    };
    onChange((prev) => [newNote, ...prev]);
    setSelectedId(id);
    setQuery('');
  };

  const updateNote = (id: string, patch: Partial<Pick<NoteItem, 'title' | 'body'>>) => {
    onChange((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
    );
  };

  const deleteNote = (id: string) => {
    onChange((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const wordCount = activeNote
    ? activeNote.body.trim()
      ? activeNote.body.trim().split(/\s+/).length
      : 0
    : 0;
  const charCount = activeNote ? activeNote.body.length : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden min-h-[600px]">
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              All notes
            </h2>
            <button
              type="button"
              onClick={createNote}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New note
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes"
              aria-label="Search notes"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[300px] lg:max-h-[540px]">
          {filteredNotes.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {notes.length === 0
                ? 'No notes yet. Create your first note to begin.'
                : 'No notes match your search.'}
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              const preview = note.body.trim().replace(/\s+/g, ' ').slice(0, 72) || 'Empty note';
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors block ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800/80'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {note.title.trim() || 'Untitled note'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {formatRelativeTime(note.updatedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{preview}</p>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col">
        {activeNote ? (
          <>
            <div className="flex items-center justify-between gap-4 px-6 py-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Saved locally</span>
                <span aria-hidden="true">·</span>
                <span>{wordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>{charCount} characters</span>
              </div>
              <button
                type="button"
                onClick={() => deleteNote(activeNote.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>

            <div className="flex-1 flex flex-col p-6 gap-3">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note title"
                aria-label="Note title"
                className="w-full bg-transparent text-2xl font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                style={{ fontFamily: 'var(--font-display)' }}
              />
              <textarea
                value={activeNote.body}
                onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
                placeholder="Start writing…"
                aria-label="Note body"
                className="flex-1 w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none min-h-[380px]"
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Your scratchpad is empty
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-5">
              Jot down meeting notes, quick drafts, or reference links. Everything saves
              automatically to this browser.
            </p>
            <button
              type="button"
              onClick={createNote}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create first note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
