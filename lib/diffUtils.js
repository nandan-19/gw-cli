
import { diffLines } from "diff";

/**
 * Compare old content with new content and return structured metadata
 */
export function getFileDiff(oldContent, newContent) {
  const changes = diffLines(oldContent, newContent);

  let added = [];
  let removed = [];

  changes.forEach(change => {
    if (change.added) {
      added.push(change.value.trim());
    } else if (change.removed) {
      removed.push(change.value.trim());
    }
  });

  return {
    added,
    removed,
  };
}
