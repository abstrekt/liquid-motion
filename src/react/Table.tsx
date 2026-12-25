'use client';
import type { ReactNode } from 'react';
import { Checkbox } from './Choices.tsx';
import { Icon } from './Icon.tsx';
import { Skeleton } from './Showing.tsx';
import { cx, type Props } from './shared.ts';

export type Column<Row> = { key: string; label: ReactNode; /** What a cell shows. Without it, the row's own value under `key`. */ cell?: (row: Row) => ReactNode; /** For numbers. */ align?: 'end'; sortable?: boolean; width?: number | string };
export type Sort = { key: string; way: 'ascending' | 'descending' };
type TableProps<Row> = Props<'table', {
  columns: Column<Row>[]; rows: Row[]; rowKey: (row: Row) => string;
  /** Read out as the table's name. `showCaption` also shows it. */
  caption: string; showCaption?: boolean;
  /** The table only says what was asked for. The project sorts the rows. */
  sort?: Sort; onSort?: (sort: Sort) => void;
  /** With `onPicked`, every row gets a checkbox. */
  picked?: string[]; onPicked?: (keys: string[]) => void; rowName?: (row: Row) => string;
  /** Shows the shape of this many rows. */
  loading?: number | false; empty?: ReactNode;
}>;

export function Table<Row>({ columns, rows, rowKey, caption, showCaption, sort, onSort, picked = [], onPicked, rowName = rowKey, loading, empty = 'Nothing to show', className, ...rest }: TableProps<Row>) {
  const keys = rows.map(rowKey), all = keys.length > 0 && keys.every((k) => picked.includes(k)), some = keys.some((k) => picked.includes(k));
  const next = (key: string): Sort => ({ key, way: sort?.key === key && sort.way === 'ascending' ? 'descending' : 'ascending' });
  const width = columns.length + (onPicked ? 1 : 0);
  return (
    <div className="ui-table-box">
      <table {...rest} aria-busy={!!loading || undefined} className={cx('ui-table', className)}>
        <caption className={showCaption ? 'ui-table-caption' : 'ui-hidden'}>{caption}</caption>
        <thead>
          <tr>
            {onPicked && <th className="ui-table-pick"><Checkbox label={<span className="ui-hidden">Pick every row</span>} checked={all} partly={some && !all} disabled={!keys.length || !!loading} onValue={(on) => onPicked(on ? [...new Set([...picked, ...keys])] : picked.filter((k) => !keys.includes(k)))} /></th>}
            {columns.map((c) => (
              <th key={c.key} scope="col" data-align={c.align} style={{ width: c.width }} aria-sort={sort?.key === c.key ? sort.way : undefined}>
                {c.sortable && onSort ? <button type="button" className="ui-sort" onClick={() => onSort(next(c.key))}>{c.label}<Icon name={sort?.key !== c.key ? 'chevrons-up-down' : sort.way === 'ascending' ? 'arrow-up' : 'arrow-down'} /></button> : c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? Array.from({ length: loading }, (_, r) => <tr key={r}>{Array.from({ length: width }, (_, c) => <td key={c}><Skeleton width={c % 2 ? '60%' : '80%'} style={{ marginInlineStart: columns[onPicked ? c - 1 : c]?.align === 'end' ? 'auto' : undefined }} /></td>)}</tr>)
            : !rows.length ? <tr><td colSpan={width} className="ui-muted">{empty}</td></tr>
            : rows.map((row) => {
              const key = rowKey(row), on = picked.includes(key);
              return (
                <tr key={key} aria-selected={onPicked ? on : undefined} data-picks={onPicked ? '' : undefined}>
                  {onPicked && <td className="ui-table-pick"><Checkbox label={<span className="ui-hidden">Pick {rowName(row)}</span>} checked={on} onValue={(v) => onPicked(v ? [...picked, key] : picked.filter((k) => k !== key))} /></td>}
                  {columns.map((c) => <td key={c.key} data-align={c.align}>{c.cell ? c.cell(row) : (row as Record<string, ReactNode>)[c.key]}</td>)}
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}
