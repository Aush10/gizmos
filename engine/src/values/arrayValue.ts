// A 2D block of scalars (a range or array result), stored row-major.

import type { Scalar } from "./valueTypes.ts";

export class ArrayValue {
  rows: Scalar[][];
  constructor(rows: Scalar[][]) {
    this.rows = rows;
  }
  get height(): number {
    return this.rows.length;
  }
  get width(): number {
    return this.rows[0]?.length ?? 0;
  }
  get(r: number, c: number): Scalar {
    return this.rows[r]?.[c] ?? null;
  }
  /** All cells in row-major order. */
  flat(): Scalar[] {
    return this.rows.flat();
  }
  map(fn: (v: Scalar, r: number, c: number) => Scalar): ArrayValue {
    return new ArrayValue(this.rows.map((row, r) => row.map((v, c) => fn(v, r, c))));
  }
  getRow(r: number): ArrayValue {
    return new ArrayValue([this.rows[r].slice()]);
  }
  getColumn(c: number): ArrayValue {
    return new ArrayValue(this.rows.map((row) => [row[c] ?? null]));
  }
  static fill(h: number, w: number, fn: (r: number, c: number) => Scalar): ArrayValue {
    const rows: Scalar[][] = [];
    for (let r = 0; r < h; r++) {
      const row: Scalar[] = [];
      for (let c = 0; c < w; c++) row.push(fn(r, c));
      rows.push(row);
    }
    return new ArrayValue(rows);
  }
  static column(values: Scalar[]): ArrayValue {
    return new ArrayValue(values.map((v) => [v]));
  }
  static row(values: Scalar[]): ArrayValue {
    return new ArrayValue([values]);
  }
}

export const isArray = (v: unknown): v is ArrayValue => v instanceof ArrayValue;
