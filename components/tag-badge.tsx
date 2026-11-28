import type { Category } from "@/lib/types";
import { tagProvenance } from "@/lib/tags";
export function TagBadge({ tag }: { tag: Category }) {
  return <span className={`tag-badge tag-${tag.tag_origin}`}><strong>{tag.category_name}</strong><small>{tagProvenance(tag)}</small></span>;
}
