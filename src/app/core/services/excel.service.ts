import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

import { Member } from '../models/member.model';

/** A raw worksheet row: header text -> cell value. */
type RawRow = Record<string, unknown>;

/**
 * Reads an uploaded `.xlsx` / `.xls` file with SheetJS and maps the first
 * worksheet into strongly-typed {@link Member} records.
 *
 * Column matching is tolerant: headers are normalized (lower-cased, stripped of
 * spaces and punctuation) before lookup, so "Reg No", "REG. No" and "RegNo"
 * all resolve to the same field.
 */
@Injectable({ providedIn: 'root' })
export class ExcelService {
  /** Accepted header spellings per field, in priority order (already normalized). */
  private readonly columnAliases = {
    regNo: ['regno', 'registrationno', 'registrationnumber', 'regnumber'],
    fullName: ['fullname', 'name', 'membername'],
    package: ['package', 'membershippackage', 'membership', 'plan'],
    doj: ['doj', 'dateofjoining', 'joiningdate', 'datejoined', 'joined'],
    contactNumber: ['contactnumber', 'contact', 'phone', 'phonenumber', 'mobile', 'mobilenumber'],
    email: ['email', 'emailaddress', 'mail'],
  } as const;

  /** Parse a spreadsheet file into the member list of its first sheet. */
  async parse(file: File): Promise<Member[]> {
    const buffer = await file.arrayBuffer();
    // Read dates as raw Excel serials (cellDates: false) so we can format them
    // deterministically in UTC and avoid the SheetJS off-by-one timezone bug.
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('This workbook has no sheets to read.');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: '', raw: true });

    return rows
      .map((row, index) => this.mapRow(row, index))
      .filter((member): member is Member => member !== null);
  }

  private mapRow(row: RawRow, index: number): Member | null {
    const cells = this.normalizeKeys(row);

    const regNo = this.text(this.pick(cells, this.columnAliases.regNo));
    const fullName = this.text(this.pick(cells, this.columnAliases.fullName));

    // Ignore blank spacer rows that carry neither an id nor a name.
    if (!regNo && !fullName) {
      return null;
    }

    return {
      id: index,
      regNo,
      fullName,
      package: this.text(this.pick(cells, this.columnAliases.package)),
      doj: this.formatDate(this.pick(cells, this.columnAliases.doj)),
      contactNumber: this.formatPhone(this.pick(cells, this.columnAliases.contactNumber)),
      email: this.text(this.pick(cells, this.columnAliases.email)),
    };
  }

  /** Index a row's cells by their normalized header for tolerant lookup. */
  private normalizeKeys(row: RawRow): Map<string, unknown> {
    const cells = new Map<string, unknown>();
    for (const [header, value] of Object.entries(row)) {
      cells.set(this.normalizeKey(header), value);
    }
    return cells;
  }

  private normalizeKey(header: string): string {
    return header.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  /** Return the first non-empty cell among the given header aliases. */
  private pick(cells: Map<string, unknown>, aliases: readonly string[]): unknown {
    for (const alias of aliases) {
      const value = cells.get(alias);
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        return value;
      }
    }
    return '';
  }

  private text(value: unknown): string {
    return String(value ?? '').trim();
  }

  /** Restore the leading zero Excel drops when storing a phone number as a float. */
  private formatPhone(value: unknown): string {
    if (value === '' || value == null) {
      return '';
    }
    const raw = typeof value === 'number' ? Math.round(value).toString() : String(value);
    let digits = raw.replace(/\D/g, '');
    if (!digits) {
      return this.text(value);
    }
    if (digits.length === 10) {
      digits = `0${digits}`; // e.g. 3332803410 -> 03332803410
    }
    return digits;
  }

  /** Format a joining date as "07 Jun 2026", tolerating Excel serial, Date or string input. */
  private formatDate(value: unknown): string {
    const date = this.toDate(value);
    if (!date) {
      return this.text(value);
    }
    // UTC getters: dates are anchored to UTC midnight, so the calendar day is
    // stable regardless of the viewer's timezone.
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${day} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }

  private toDate(value: unknown): Date | null {
    if (typeof value === 'number' && isFinite(value)) {
      // Excel serial date: whole days since 1899-12-30, mapped to UTC midnight.
      const date = new Date(Math.round((value - 25569) * 86400000));
      return isNaN(date.getTime()) ? null : date;
    }
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value;
    }
    if (typeof value === 'string' && value.trim()) {
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date;
    }
    return null;
  }
}
