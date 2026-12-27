// What Gizmo shares. Written by app/src/share/shareSnapshot.ts in Gizmo; keep the two in step.

/** What the cell shows, plus the number or TRUE/FALSE behind it. Older copies of Gizmo send only the text. */
export interface SharedCell { text: string; value?: number | boolean; error?: boolean }

export interface SharedCells {
  app: "gizmo";
  /** The workspace showing in Gizmo now. */
  active: string;
  workspaces: { name: string; cells: Record<string, SharedCell> }[];
}
