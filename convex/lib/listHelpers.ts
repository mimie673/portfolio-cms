import { sameContent } from "./sameContent";

export type ListRow = {
  deletedInDraft: boolean;
  draft: unknown;
  published?: unknown;
};

// A row is "changed" if it's new, edited, or deleted while still live
export function rowChanged(row: ListRow) {
  if (row.deletedInDraft) return row.published !== undefined;
  return row.published === undefined || !sameContent(row.draft, row.published);
}