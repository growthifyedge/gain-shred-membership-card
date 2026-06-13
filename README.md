# Gain Shred — Membership Card Admin

Internal admin tool to generate Gain Shred membership cards from an Excel sheet.
Upload the member spreadsheet, click a member, see a live card preview, and
download it as a high-resolution PNG. Built with **Angular 22** (standalone
components, signals) and **SheetJS (xlsx)**.

> Internal/back-office use only — there is no public-facing UI, login, server or
> database. Everything runs in the browser.

## What it does

1. **Upload** an `.xlsx` / `.xls` file (drag-and-drop or browse).
2. **Reads it dynamically** with SheetJS — tolerant column matching, so
   `Reg No`, `Full Name`, `Package`, `DOJ` are detected regardless of spacing.
3. **Lists** every member in a searchable, scrollable table.
4. **Click a row → instant card preview** with four auto-filled fields.
5. **Download PNG** renders the selected card at the template's native resolution.
6. **Download All Cards** renders every member's card and saves them as one ZIP
   (`gain-shred-cards.zip`), each named `RegNo-Name.png`.

Only these four fields are placed on the card:

| Card label          | Excel column |
| ------------------- | ------------ |
| REG. No             | `Reg No`     |
| NAME                | `Full Name`  |
| MEMBERSHIP PACKAGE  | `Package`    |
| DATE OF JOINING     | `DOJ`        |

## Requirements

- **Node.js 20.19+ / 22+** and npm 10+.

## Installation

```bash
npm install
```

## Run locally

```bash
npm start            # dev server at http://localhost:4200
```

```bash
npm run build        # production build into dist/
```

## npm packages

- **`xlsx`** (SheetJS) — reads the Excel file in the browser.
- **`jszip`** — bundles all generated PNGs into a single ZIP for bulk download.
- Everything else is standard Angular 22 (`@angular/*`). Card rendering uses the
  native `<canvas>` API — no PDF/image libraries.

## Adjusting text position on the card

Everything about where the four values sit is in **one file**:

```
src/app/features/card-generator/card-position.config.ts
```

Each field exposes `x`, `y`, `fontSize`, `width`, `fontWeight` (all percentages
of the card, except `fontWeight`). Edit a number, save, done — the change
applies to both the preview and the downloaded PNG. To use a different template
image, replace `public/assets/membership-card.png` and update `aspectRatio`.

## Folder structure

```
gain-shred-membership-card/
├── public/
│   └── assets/membership-card.png          # card background template
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/member.model.ts       # Member type
│   │   │   └── services/
│   │   │       ├── excel.service.ts          # SheetJS parsing → Member[]
│   │   │       └── card-renderer.service.ts  # canvas → PNG download
│   │   ├── features/card-generator/
│   │   │   ├── card-generator.{ts,html,scss} # dashboard container (state)
│   │   │   ├── card-position.config.ts       # ← FIELD POSITIONS (edit here)
│   │   │   ├── card-values.ts                # member → display values
│   │   │   └── components/
│   │   │       ├── excel-upload/             # upload button + drag/drop
│   │   │       ├── member-list/              # searchable member table
│   │   │       └── membership-card/          # card preview (CSS overlay)
│   │   ├── shared/directives/fit-text.directive.ts  # shrink long values to fit
│   │   ├── app.ts                            # root shell
│   │   └── app.config.ts
│   ├── index.html                            # fonts (Inter + Rajdhani)
│   ├── main.ts
│   └── styles.scss                           # admin theme tokens
├── angular.json
└── package.json
```

## Not included (by design)

PDF export, authentication, persistence/database.
