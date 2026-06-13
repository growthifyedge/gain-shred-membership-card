/**
 * ════════════════════════════════════════════════════════════════════════
 *  CARD FIELD POSITIONS — the ONLY file to edit to place text on the card.
 * ════════════════════════════════════════════════════════════════════════
 *
 *  All numbers are PERCENTAGES of the card, so they stay correct at any size
 *  and drive BOTH the on-screen preview and the downloaded PNG.
 *
 *    x          → horizontal start of the text   (% of card WIDTH,  0 = left)
 *    y          → vertical center of the text     (% of card HEIGHT, 0 = top)
 *    fontSize   → text size                       (% of card WIDTH)
 *    width      → text shrinks to fit within this (% of card WIDTH)
 *    fontWeight → 400 (normal) … 700 (bold) … 800
 *
 *  Tweak `x` / `y` to move a field onto its blank line; `fontSize` to resize.
 *
 *  If you swap the template image (public/assets/membership-card.png), update
 *  `aspectRatio` to (image width ÷ image height).
 */

export interface CardFieldPosition {
  /** Horizontal start of the value, % of card width. */
  x: number;
  /** Vertical center of the value, % of card height. */
  y: number;
  /** Font size, % of card width. */
  fontSize: number;
  /** Value shrinks to stay within this width, % of card width. */
  width: number;
  /** Font weight: 400–800. */
  fontWeight: number;
}

export interface CardConfig {
  /** Background template, served from public/. */
  background: string;
  /** Template aspect ratio (width ÷ height). */
  aspectRatio: number;
  /** Text colour for all four values. */
  textColor: string;
  fields: {
    regNo: CardFieldPosition;
    fullName: CardFieldPosition;
    package: CardFieldPosition;
    doj: CardFieldPosition;
  };
}

export const CARD_CONFIG: CardConfig = {
  background: 'assets/membership-card.png',
  aspectRatio: 3503 / 2250,
  textColor: '#eef1f7',
  fields: {
    //                x      y    fontSize  width  fontWeight
    regNo: { x: 62, y: 30.2, fontSize: 2.4, width: 33, fontWeight: 600 },
    fullName: { x: 60, y: 43.8, fontSize: 2.4, width: 36, fontWeight: 600 },
    package: { x: 63.5, y: 59.2, fontSize: 2.3, width: 32, fontWeight: 600 },
    doj: { x: 59.5, y: 77.2, fontSize: 2.3, width: 36, fontWeight: 600 },
  },
};
