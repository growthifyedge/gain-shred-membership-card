/**
 * A single gym member, normalized from one row of the uploaded Excel file.
 *
 * Only `regNo`, `fullName`, `package` and `doj` are rendered onto the card.
 * The remaining fields are kept so the table can show richer detail.
 */
export interface Member {
  /** Stable id (the source row index) used for selection + `@for` tracking. */
  readonly id: number;
  /** REG. No — e.g. "GS-1001". */
  readonly regNo: string;
  /** Member full name — e.g. "Shuja Naqvi". */
  readonly fullName: string;
  /** Membership package — e.g. "Monthly", "Quarterly", "Half Yearly". */
  readonly package: string;
  /** Date of joining, preformatted for display — e.g. "07 Jun 2026". */
  readonly doj: string;
  /** Contact number, normalized with its leading zero — e.g. "03332803410". */
  readonly contactNumber: string;
  /** Email address. */
  readonly email: string;
}
