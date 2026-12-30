import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'volume' | 'data';

interface UnitOption {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const CATEGORIES: { id: UnitCategory; label: string; units: UnitOption[] }[] = [
  {
    id: 'length',
    label: 'Length',
    units: [
      { id: 'm', label: 'Meters', symbol: 'm', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'mi', label: 'Miles', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  {
    id: 'weight',
    label: 'Weight',
    units: [
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: (v) => v, fromBase: (v) => v },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: (v) => v * 0.028349523, fromBase: (v) => v / 0.028349523 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { id: 'l', label: 'Liters', symbol: 'L', toBase: (v) => v, fromBase: (v) => v },
      { id: 'ml', label: 'Milliliters', symbol: 'mL', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: (v) => v * 3.785411784, fromBase: (v) => v / 3.785411784 },
      { id: 'qt', label: 'US Quarts', symbol: 'qt', toBase: (v) => v * 0.946352946, fromBase: (v) => v / 0.946352946 },
      { id: 'cup', label: 'US Cups', symbol: 'cup', toBase: (v) => v * 0.236588236, fromBase: (v) => v / 0.236588236 },
      { id: 'floz', label: 'Fluid Ounces', symbol: 'fl oz', toBase: (v) => v * 0.029573529, fromBase: (v) => v / 0.029573529 },
    ],
  },
  {
    id: 'data',
    label: 'Data',
    units: [
      { id: 'mb', label: 'Megabytes', symbol: 'MB', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kb', label: 'Kilobytes', symbol: 'KB', toBase: (v) => v / 1024, fromBase: (v) => v * 1024 },
      { id: 'gb', label: 'Gigabytes', symbol: 'GB', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      { id: 'tb', label: 'Terabytes', symbol: 'TB', toBase: (v) => v * 1024 * 1024, fromBase: (v) => v / (1024 * 1024) },
      { id: 'b', label: 'Bytes', symbol: 'B', toBase: (v) => v / (1024 * 1024), fromBase: (v) => v * 1024 * 1024 },
    ],
  },
];

function formatConverted(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  if (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-5) {
    return value.toExponential(4);
  }
  return Number(value.toPrecision(7)).toLocaleString(undefined, {
    maximumFractionDigits: 6,
  });
}

export function ConverterApp() {
  const [categoryId, setCategoryId] = useState<UnitCategory>('length');
  const [amount, setAmount] = useState('10');
  const [fromId, setFromId] = useState('km');
  const [toId, setToId] = useState('mi');

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const fromUnit = category.units.find((u) => u.id === fromId) ?? category.units[0];
  const toUnit = category.units.find((u) => u.id === toId) ?? category.units[1] ?? category.units[0];

  const numericAmount = Number(amount);
  const validInput = amount.trim() !== '' && Number.isFinite(numericAmount);
  const baseValue = validInput ? fromUnit.toBase(numericAmount) : NaN;
  const convertedValue = validInput ? toUnit.fromBase(baseValue) : NaN;

  const handleCategoryChange = (nextId: UnitCategory) => {
    const nextCat = CATEGORIES.find((c) => c.id === nextId)!;
    setCategoryId(nextId);
    setFromId(nextCat.units[0].id);
    setToId(nextCat.units[1]?.id ?? nextCat.units[0].id);
  };

  const swapUnits = () => {
    setFromId(toUnit.id);
    setToId(fromUnit.id);
  };

  const referenceRows = useMemo(
    () =>
      category.units.map((unit) => ({
        ...unit,
        value: validInput ? unit.fromBase(baseValue) : NaN,
      })),
    [category.units, validInput, baseValue]
  );

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                cat.id === categoryId
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-2">
            <label
              htmlFor="converter-input"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              From
            </label>
            <div className="flex gap-2">
              <input
                id="converter-input"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-3 text-xl font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
              />
              <select
                value={fromUnit.id}
                onChange={(e) => setFromId(e.target.value)}
                aria-label="Source unit"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={swapUnits}
            aria-label="Swap units"
            className="h-[54px] w-full md:w-[54px] rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="space-y-2">
            <label
              htmlFor="converter-target"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              To
            </label>
            <div className="flex gap-2">
              <div
                id="converter-target"
                className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/60 px-3.5 py-3 text-xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 truncate"
              >
                {formatConverted(convertedValue)}
              </div>
              <select
                value={toUnit.id}
                onChange={(e) => setToId(e.target.value)}
                aria-label="Target unit"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            All {category.label.toLowerCase()} equivalents
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {validInput ? `${numericAmount} ${fromUnit.symbol}` : 'Enter a number'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="text-left font-medium px-5 py-2.5">Unit</th>
                <th className="text-left font-medium px-5 py-2.5">Symbol</th>
                <th className="text-right font-medium px-5 py-2.5">Converted value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {referenceRows.map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.id === toUnit.id
                      ? 'bg-blue-50/50 dark:bg-blue-950/20'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className="px-5 py-2.5 text-slate-900 dark:text-slate-100 font-medium">
                    {row.label}
                  </td>
                  <td className="px-5 py-2.5 text-slate-500 dark:text-slate-400 font-mono">
                    {row.symbol}
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatConverted(row.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
