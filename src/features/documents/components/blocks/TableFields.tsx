import { useState } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockContent } from '@/shared/lib/schema';
import { Button, StatusMessage, TextField } from '@/shared/ui';
import {
  tableCellSet,
  tableColumnAdd,
  tableColumnCount,
  tableColumnDelete,
  tableRowAdd,
  tableRowDelete,
  type TableRows,
} from '../../table';

const MAX_COLUMNS = 8;
const MAX_ROWS = 100;

type TableContent = Extract<BlockContent, { type: 'table' }>;

interface TableFieldsProps {
  content: TableContent;
  onChange: (content: TableContent) => void;
}

/** One group of fields per row. Each field is named after its column's title. */
export function TableFields({ content, onChange }: TableFieldsProps) {
  const [announcement, setAnnouncement] = useState('');
  const { rows, hasHeaderRow } = content;
  const columnCount = tableColumnCount(rows);

  function changeRows(nextRows: TableRows, message = ''): void {
    onChange({ ...content, rows: nextRows });
    setAnnouncement(message);
  }

  function cellLabel(rowIndex: number, columnIndex: number): string {
    const columnTitle = rows[0]?.[columnIndex]?.trim();
    if (hasHeaderRow && rowIndex > 0 && columnTitle) return columnTitle;
    return t('blocks.tableColumn', { column: formatNumber(columnIndex + 1) });
  }

  return (
    <>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          checked={hasHeaderRow}
          onChange={(event) => {
            onChange({ ...content, hasHeaderRow: event.target.checked });
          }}
          className="size-6 shrink-0 accent-primary"
        />
        {t('blocks.tableHeader')}
      </label>
      {rows.map((row, rowIndex) => {
        const rowNumber = formatNumber(rowIndex + 1);
        return (
          // Rows have no identity of their own, and every field is controlled.
          <fieldset key={rowIndex} className="space-y-4 rounded-3xl bg-background p-4">
            <legend className="float-start mb-3 w-full text-lg font-bold">
              {t('blocks.tableRow', { row: rowNumber })}
            </legend>
            <div className="clear-both space-y-4">
              {row.map((cell, columnIndex) => (
                <TextField
                  key={columnIndex}
                  label={cellLabel(rowIndex, columnIndex)}
                  value={cell}
                  autoComplete="off"
                  onChange={(event) => {
                    changeRows(tableCellSet(rows, rowIndex, columnIndex, event.target.value));
                  }}
                />
              ))}
            </div>
            {rows.length > 1 && (
              <Button
                variant="tonal"
                className="w-full"
                onClick={() => {
                  changeRows(
                    tableRowDelete(rows, rowIndex),
                    t('blocks.tableRowDeleted', { row: rowNumber }),
                  );
                }}
              >
                {t('blocks.tableDeleteRow', { row: rowNumber })}
              </Button>
            )}
          </fieldset>
        );
      })}
      <div className="grid gap-3">
        {rows.length < MAX_ROWS && (
          <Button
            variant="tonal"
            onClick={() => {
              const row = formatNumber(rows.length + 1);
              changeRows(tableRowAdd(rows), t('blocks.tableRowAdded', { row }));
            }}
          >
            {t('blocks.tableAddRow')}
          </Button>
        )}
        {columnCount < MAX_COLUMNS && (
          <Button
            variant="tonal"
            onClick={() => {
              const column = formatNumber(columnCount + 1);
              changeRows(tableColumnAdd(rows), t('blocks.tableColumnAdded', { column }));
            }}
          >
            {t('blocks.tableAddColumn')}
          </Button>
        )}
        {columnCount > 1 && (
          <Button
            variant="tonal"
            onClick={() => {
              const column = formatNumber(columnCount);
              changeRows(tableColumnDelete(rows), t('blocks.tableColumnDeleted', { column }));
            }}
          >
            {t('blocks.tableDeleteColumn')}
          </Button>
        )}
      </div>
      <StatusMessage status={announcement ? { tone: 'success', text: announcement } : null} />
    </>
  );
}
