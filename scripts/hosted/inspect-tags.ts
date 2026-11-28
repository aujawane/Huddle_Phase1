import { writeFile } from "node:fs/promises";
import { management, ref } from "./management";
import library from "../../lib/official-tags.json";
const normalize = (name: string) => name.normalize("NFKC").replace(/\s+/gu, " ").trim().toLowerCase();
async function main() {
  const project = await management(`/projects/${ref}`);
  if (project.id !== ref) throw new Error("Unexpected project identity.");
  const history = await management(`/projects/${ref}/database/migrations`);
  const state = await management(`/projects/${ref}/database/query/read-only`, "POST", { query: "SELECT jsonb_build_object('categories',(select jsonb_agg(jsonb_build_object('category_id',c.category_id,'category_name',c.category_name,'type_id',c.type_id,'type_name',t.type_name) order by c.category_id) from public.category c join public.category_type t using(type_id)),'assignments',(select coalesce(jsonb_agg(jsonb_build_object('club_id',cc.club_id,'category_id',cc.category_id)),'[]') from public.club_category cc),'clubs',(select coalesce(jsonb_agg(jsonb_build_object('club_id',club_id,'status',status)),'[]') from public.club)) as state" });
  const categories: { category_id: number; category_name: string }[] = state[0].state.categories;
  const byName = new Map<string, number[]>();
  for (const c of categories) byName.set(normalize(c.category_name), [...(byName.get(normalize(c.category_name)) ?? []), c.category_id]);
  const names = library.flatMap((g) => g.tags);
  const matched = names.filter((n) => byName.has(normalize(n)));
  const retainedLegacy = categories.filter((c) => !names.some((n) => normalize(n) === normalize(c.category_name)));
  const summary = { project: { ref, name: project.name }, history: history.map((m: { version: string; name: string }) => ({ version: m.version, name: m.name })), ...state[0].state, curatedCount: names.length, preservedOfficialIds: matched.length, addedOfficialRows: names.length - matched.length, retainedLegacyRows: retainedLegacy.length, normalizedConflicts: [...byName].filter(([, ids]) => ids.length > 1) };
  await writeFile("docs/tags-before-migration.json", JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify({ ...summary, categories: undefined, assignments: summary.assignments, clubs: summary.clubs }, null, 2));
}
main().catch(() => { console.error("Huddle-only read-only tag inspection failed; credentials suppressed."); process.exitCode = 1; });
