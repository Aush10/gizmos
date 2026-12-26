// The help shown by the "help" command.

export const HELP = `
  A1 5                  put 5 in A1
  B1 =A1*[2+1]          put a formula in B1 (anything after the address is the input)
  A1                    show what A1 contains and why it errors, if it does
  A1 ^^ size(8,4)       a configuration cell: size(rows, cols) here; color and bargrid show in the window
  = SUM(1,2)            quick calculation, not saved in a cell
  show                  print the grid
  size 6x8              change the grid to 6 rows x 8 columns
  name rate = B1:B4     define a named range
  fn TAX(x) = x*rate    define a named function in this workspace
  libfn HALF(x) = x/2   define a named function in the shared library (all workspaces)
  names                 list named ranges and functions
  funcs [text]          list built-in functions (optionally matching text)
  new Budget [5x5]      start a new workspace
  save                  save the current workspace
  open Budget           open a saved workspace
  list                  list saved workspaces
  sheets                list open workspaces (* = current). Formulas can use Budget!A1 or 'My Sheet'!A1:B3
  rename New Name       rename the current workspace
  delete Budget         delete a saved workspace
  fill A1:A2 A1:A10     autofill: extend A1:A2 down to A10 (numbers, dates, "Item 1", formulas)
  copy A1:B2 / cut A1   copy or cut cells
  paste C1              paste (copied formulas shift their references; cut ones don't)
  undo / redo           undo or redo the last change
  format A1:A3 percent  number format: number, percent, currency, date, time... or a code like 0.00 ("auto" clears)
  checkbox A1:A5        make tick boxes ("off" to remove);  tick A1  ticks/unticks
  dropdown B1 Yes,No    dropdown list (add "warn" to allow other values); dropdown B1 range D1:D9
  color A1:A5 >10 red   conditional colour (>x <x =x contains:x formula:A1>B1 empty notempty)
  iterate on 3          let formulas loop back on themselves, recalculating up to 3 times (max 5); iterate off
  recalc                re-roll random numbers
  quit
`;
