'use client';

export interface LegendItem {
  id: string;
  label: string;
  color: string;
  dashArray?: string;
}

interface ChartLegendProps {
  items: LegendItem[];
  hiddenIds?: Set<string>;
  onToggle?: (id: string) => void;
}

export function ChartLegend({ items, hiddenIds, onToggle }: ChartLegendProps) {
  if (!items.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
      {items.map((item) => {
        const isHidden = hiddenIds?.has(item.id) ?? false;
        if (onToggle) {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item.id)}
              aria-pressed={!isHidden}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded py-0.5 text-left hover:opacity-100"
              style={{
                opacity: isHidden ? 0.4 : 1,
                color: 'var(--ink-secondary)',
                textDecoration: isHidden ? 'line-through' : 'none',
              }}
            >
              <svg width="16" height="8" aria-hidden="true" className="shrink-0">
                <line
                  x1="0"
                  y1="4"
                  x2="16"
                  y2="4"
                  stroke={item.color}
                  strokeWidth="2.5"
                  strokeDasharray={item.dashArray}
                />
              </svg>
              <span>{item.label}</span>
            </button>
          );
        }

        return (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </span>
        );
      })}
    </div>
  );
}
