# Thingamabob

A bobber for web forms. It floats on top of the page, scans for things to hook, and hooks your values onto them: it
lists every field, you fill in one column with values or formulas, and
**Send** drops them all into the form at once. It works on its own, and it can also pull values from
[Gizmo](../README.md) if you have it.

![The Thingamabob window](../journal/screens/thingamajig-v0.2.png)

## Get it

Works in Chrome, Edge, Brave and other Chromium browsers.

1. Get the zip: open the latest green **Tests** run under **Actions** and download **thingamabob** from its Artifacts.
2. Unzip it somewhere it can stay. The browser reads it from that folder every time.
3. Go to `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped folder.
5. Click the puzzle piece in the toolbar and pin Thingamabob.

## Using it

1. On the page with the form, click the Thingamabob button (or press **Alt+Shift+F**).
2. Fill in column C. Leave a row blank to leave that field alone.
3. Press **Send**. Thingamabob never submits the form, so check it over and do that yourself.

| Column | What it shows |
|---|---|
| **A** Field on page | Where the field is. Click it to see the field light up on the page |
| **B** What it's for | The field's label, or the closest thing the page has to one |
| **C** Fill with | What you want in it |
| **D** In it now | What it holds, and after Send, whether it went in |

**What you can put in column C**

| Type | You get |
|---|---|
| `Ada Lovelace` | Exactly that |
| `=1200*1.08` | The answer. The maths is built in |
| `=C2*2`, `=SUM(C1:C3)` or `=D4+1` | Maths on other rows of this window. C is what you're filling in, D is what's on the page |
| `=TODAY()`, `=UPPER("ada")`... | Any of [Gizmo's functions](../README.md#functions), with no need for Gizmo itself |
| `=SEQUENCE(5)` | A list, running down the blank rows below |
| `TRUE` or `FALSE` | A tick box ticked or not |
| `France` | That choice in a dropdown or set of round buttons |
| `'=A1` | The text `=A1` itself |

You can also copy a column of cells from Sheets, Excel or Gizmo and paste it: the values run down the rows.

**With Gizmo (optional).** Open the Gizmo desktop app and click **🔗** in its toolbar. A green dot and the name of the
workspace appear at the top of Thingamabob, and Gizmo remembers the choice. Then you can also use:

| Type | You get |
|---|---|
| `=Gizmo!A1` | Cell A1 of the workspace showing in Gizmo |
| `=Budget!B2` or `='My Trip'!B2` | A cell from a workspace by name |
| `=Budget!B2*1.08` | Maths on a Gizmo cell |
| `=Budget!A1:A5` | A column of cells, running down the blank rows below |

**Dates** typed like `12/9/2026` are read month first.

## What it can see

- It can only read a page after you click its button there, and only that tab. A different site needs a new click.
- Nothing leaves your computer. Gizmo's cells are only offered to browser extensions on this computer, and only while 🔗 is on.
- Saved passwords show as dots, never as text. Hidden and locked fields are left out.

## Not yet

- Forms inside a box from another site (many card payment boxes) don't show up.
- Search-as-you-type lists get the text but may still need you to pick the match.
- Nothing is remembered once you close the window.

## For developers

`npm install`, then `npm run build` makes `dist/`, `npm test` runs the logic tests, and `npm run smoke` drives the
extension in Chromium.

| Folder | What's in it |
|---|---|
| `src/page/` | Runs in the web page: finds fields, reads them, fills them |
| `src/window/` | The four-column window |
| `src/sheet/` | The four columns as a small spreadsheet, using Gizmo's formula engine (built in) |
| `src/gizmo/` | The optional link: reads Gizmo's shared cells (the other end is `app/src/share/` and `desktop/src-tauri/src/share.rs`) |
| `src/values/` | Turns values into what each kind of field needs |

## Credits

Designed by Aush. Built with [Claude](https://claude.ai) by Anthropic. MIT license.
