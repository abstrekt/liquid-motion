'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Checkbox } from './Choices.js';
import { Icon } from './Icon.js';
import { Skeleton } from './Showing.js';
import { cx } from './shared.js';
export function Table({ columns, rows, rowKey, caption, showCaption, sort, onSort, picked = [], onPicked, rowName = rowKey, loading, empty = 'Nothing to show', className, ...rest }) {
    const keys = rows.map(rowKey), all = keys.length > 0 && keys.every((k) => picked.includes(k)), some = keys.some((k) => picked.includes(k));
    const next = (key) => ({ key, way: sort?.key === key && sort.way === 'ascending' ? 'descending' : 'ascending' });
    const width = columns.length + (onPicked ? 1 : 0);
    return (_jsx("div", { className: "ui-table-box", children: _jsxs("table", { ...rest, "aria-busy": !!loading || undefined, className: cx('ui-table', className), children: [_jsx("caption", { className: showCaption ? 'ui-table-caption' : 'ui-hidden', children: caption }), _jsx("thead", { children: _jsxs("tr", { children: [onPicked && _jsx("th", { className: "ui-table-pick", children: _jsx(Checkbox, { label: _jsx("span", { className: "ui-hidden", children: "Pick every row" }), checked: all, partly: some && !all, disabled: !keys.length || !!loading, onValue: (on) => onPicked(on ? [...new Set([...picked, ...keys])] : picked.filter((k) => !keys.includes(k))) }) }), columns.map((c) => (_jsx("th", { scope: "col", "data-align": c.align, style: { width: c.width }, "aria-sort": sort?.key === c.key ? sort.way : undefined, children: c.sortable && onSort ? _jsxs("button", { type: "button", className: "ui-sort", onClick: () => onSort(next(c.key)), children: [c.label, _jsx(Icon, { name: sort?.key !== c.key ? 'chevrons-up-down' : sort.way === 'ascending' ? 'arrow-up' : 'arrow-down' })] }) : c.label }, c.key)))] }) }), _jsx("tbody", { children: loading ? Array.from({ length: loading }, (_, r) => _jsx("tr", { children: Array.from({ length: width }, (_, c) => _jsx("td", { children: _jsx(Skeleton, { width: c % 2 ? '60%' : '80%', style: { marginInlineStart: columns[onPicked ? c - 1 : c]?.align === 'end' ? 'auto' : undefined } }) }, c)) }, r))
                        : !rows.length ? _jsx("tr", { children: _jsx("td", { colSpan: width, className: "ui-muted", children: empty }) })
                            : rows.map((row) => {
                                const key = rowKey(row), on = picked.includes(key);
                                return (_jsxs("tr", { "aria-selected": onPicked ? on : undefined, "data-picks": onPicked ? '' : undefined, children: [onPicked && _jsx("td", { className: "ui-table-pick", children: _jsx(Checkbox, { label: _jsxs("span", { className: "ui-hidden", children: ["Pick ", rowName(row)] }), checked: on, onValue: (v) => onPicked(v ? [...picked, key] : picked.filter((k) => k !== key)) }) }), columns.map((c) => _jsx("td", { "data-align": c.align, children: c.cell ? c.cell(row) : row[c.key] }, c.key))] }, key));
                            }) })] }) }));
}
