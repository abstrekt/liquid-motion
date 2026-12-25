import type { ReactNode } from 'react';
import { type Props } from './shared.ts';
export type Column<Row> = {
    key: string;
    label: ReactNode; /** What a cell shows. Without it, the row's own value under `key`. */
    cell?: (row: Row) => ReactNode; /** For numbers. */
    align?: 'end';
    sortable?: boolean;
    width?: number | string;
};
export type Sort = {
    key: string;
    way: 'ascending' | 'descending';
};
type TableProps<Row> = Props<'table', {
    columns: Column<Row>[];
    rows: Row[];
    rowKey: (row: Row) => string;
    /** Read out as the table's name. `showCaption` also shows it. */
    caption: string;
    showCaption?: boolean;
    /** The table only says what was asked for. The project sorts the rows. */
    sort?: Sort;
    onSort?: (sort: Sort) => void;
    /** With `onPicked`, every row gets a checkbox. */
    picked?: string[];
    onPicked?: (keys: string[]) => void;
    rowName?: (row: Row) => string;
    /** Shows the shape of this many rows. */
    loading?: number | false;
    empty?: ReactNode;
}>;
export declare function Table<Row>({ columns, rows, rowKey, caption, showCaption, sort, onSort, picked, onPicked, rowName, loading, empty, className, ...rest }: TableProps<Row>): import("react").JSX.Element;
export {};
