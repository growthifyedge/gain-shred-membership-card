import { Member } from '../../core/models/member.model';

/** The four display values rendered onto the card. */
export interface CardValues {
  readonly regNo: string;
  readonly name: string;
  readonly package: string;
  readonly doj: string;
}

/**
 * Map a member to the values shown on the card. Shared by the live preview and
 * the PNG renderer so both stay byte-for-byte identical.
 */
export function toCardValues(member: Member | null): CardValues {
  return {
    regNo: member?.regNo ?? '',
    name: titleCase(member?.fullName ?? ''),
    package: member?.package ?? '',
    doj: member?.doj ?? '',
  };
}

/** Normalize messy mixed-case source names ("MUHAMMAD ARIF" / "shafay") for the card. */
function titleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\b\p{L}/gu, (char) => char.toUpperCase());
}
