import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AVAILABLE_TIMEZONES } from '../../data/defaults';
import type { WorldClockCity } from '../../types';

interface WorldClockAppProps {
  cities: WorldClockCity[];
  onChangeCities: React.Dispatch<React.SetStateAction<WorldClockCity[]>>;
}

function getDayRelation(now: Date, timeZone: string): string {
  const localDay = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const cityDay = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  if (cityDay === localDay) return 'Today';
  return cityDay > localDay ? 'Tomorrow' : 'Yesterday';
}

function getOffsetLabel(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(now);
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
}

export function WorldClockApp({ cities, onChangeCities }: WorldClockAppProps) {
  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(false);
  const [selectedAddId, setSelectedAddId] = useState('');

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const availableToAdd = AVAILABLE_TIMEZONES.filter(
    (tz) => !cities.some((c) => c.id === tz.id)
  );

  const addCity = (e: React.FormEvent) => {
    e.preventDefault();
    const match = AVAILABLE_TIMEZONES.find((tz) => tz.id === selectedAddId);
    if (!match) return;
    onChangeCities((prev) => [...prev, match]);
    setSelectedAddId('');
  };

  const removeCity = (id: string) => {
    onChangeCities((prev) => prev.filter((c) => c.id !== id));
  };

  const localTime = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  }).format(now);

  const localDate = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now);

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Local time · {localDate}</p>
          <p className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {localTime}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setUse24Hour(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                !use24Hour
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              12-hour
            </button>
            <button
              type="button"
              onClick={() => setUse24Hour(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                use24Hour
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              24-hour
            </button>
          </div>

          {availableToAdd.length > 0 && (
            <form onSubmit={addCity} className="flex items-center gap-2">
              <select
                value={selectedAddId}
                onChange={(e) => setSelectedAddId(e.target.value)}
                aria-label="Choose city to add"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
              >
                <option value="">Add a city…</option>
                {availableToAdd.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.city} ({city.region})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!selectedAddId}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 disabled:pointer-events-none dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </form>
          )}
        </div>
      </div>

      {cities.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-1">
            No pinned cities yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a city above to compare time zones side by side.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cities.map((city) => {
            const timeStr = new Intl.DateTimeFormat(undefined, {
              timeZone: city.timeZone,
              hour: '2-digit',
              minute: '2-digit',
              hour12: !use24Hour,
            }).format(now);
            const dateStr = new Intl.DateTimeFormat(undefined, {
              timeZone: city.timeZone,
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            }).format(now);
            const dayRel = getDayRelation(now, city.timeZone);
            const offset = getOffsetLabel(now, city.timeZone);

            return (
              <div
                key={city.id}
                className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {city.city}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {city.region} · {offset}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCity(city.id)}
                    aria-label={`Remove ${city.city}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <p className="text-3xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                    {timeStr}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {dayRel} · {dateStr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
