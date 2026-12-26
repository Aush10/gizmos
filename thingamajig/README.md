# Thingamajig

A slingshot for web forms. It lists every field on a page, you fill in one column with typed values or
[Gizmo](../README.md) cells, and **Send** drops them all into the form at once.

![The Thingamajig window](../journal/screens/thingamajig-v0.1.png)

## Get it

Works in Chrome, Edge, Brave and other Chromium browsers.

1. Get the zip: open the latest green **Tests** run under **Actions** and download **thingamajig** from its Artifacts.
2. Unzip it somewhere it can stay. The browser reads it from that folder every time.
3. Go to `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped folder.
5. Click the puzzle piece in the toolbar and pin Thingamajig.

## Using it

1. On the page with the form, click the Thingamajig button (or press **Alt+Shift+F**).
2. Fill in column 3. Leave a row blank to leave that field alone.
3. Press **Send**. Thingamajig never submits the form, so check it over and do that yourself.

| Column | What it shows |
|---|---|
| Field on page | Where the field is. Click it to see the field light up on the page |
| What it's for | The field's label, or the closest thing the page has to one |
| Fill with | What you want in it |
| In it now | What it holds, and after Send, whether it went in |

**What you can put in column 3**

| Type | You get |
|---|---|
| `Ada Lovelace` | Exactly that |
| `=A1` | Cell A1 of the workspace showing in Gizmo |
| `=Budget!B2` or `='My Trip'!B2` | A cell from another Gizmo workspace |
| `TRUE` or `FALSE` | A tick box ticked or not |
| `France` | That choice in a dropdown or set of round buttons |
| `'=A1` | The text `=A1` itself |

You can also copy a column of cells from Gizmo, Sheets or Excel and paste it: the values run down the rows.

**Linking Gizmo.** Open the Gizmo desktop app and right-click and choose **Share with Thingamajig**. The dot in Thingamajig turns green.
Gizmo remembers the choice. Older copies of Gizmo don't have that choice, but copy and paste still works.

**Dates** typed like `12/9/2026` are read month first.

## What it can see

- It can only read a page after you click its button there, and only that tab. A different site needs a new click.
- Nothing leaves your computer. Gizmo's cells are only offered to browser extensions on this computer, and only while sharing is on.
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
| `src/gizmo/` | Reads Gizmo's shared cells (the other end is `app/src/share/` and `desktop/src-tauri/src/share.rs`) |
| `src/values/` | Turns values into what each kind of field needs |

## Credits

Designed by Aush. Built with [Claude](https://claude.ai) by Anthropic. MIT license.
