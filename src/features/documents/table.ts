export type TableRows = string[][];

export function tableColumnCount(rows: TableRows): number {
  return Math.max(0, ...rows.map((row) => row.length));
}

export function tableCellSet(
  rows: TableRows,
  rowIndex: number,
  columnIndex: number,
  text: string,
): TableRows {
  return rows.map((row, index) => (index === rowIndex ? row.with(columnIndex, text) : row));
}

export function tableRowAdd(rows: TableRows): TableRows {
  return [...rows, Array<string>(tableColumnCount(rows)).fill('')];
}

export function tableRowDelete(rows: TableRows, rowIndex: number): TableRows {
  return rows.toSpliced(rowIndex, 1);
}

export function tableColumnAdd(rows: TableRows): TableRows {
  return rows.map((row) => [...row, '']);
}

export function tableColumnDelete(rows: TableRows): TableRows {
  return rows.map((row) => row.slice(0, -1));
}
