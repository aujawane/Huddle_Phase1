import dataset from "./demo-setup-data.json";
import { parseClubInput } from "./validation";
import type { Club } from "./types";

export {DEMO_CONFIRMATION} from "./demo-setup-confirmation";
export function demoSetupEnabled(env: Record<string,string|undefined> = process.env) {
  return env.VERCEL_ENV === "preview";
}
export function demoSetupEntry(number: unknown) {
  if (!Number.isInteger(number)) throw new Error("Choose a valid demo entry.");
  const entry = dataset.clubs.find(c => c.number === number);
  if (!entry) throw new Error("Choose a valid demo entry.");
  return { ...entry, payload: parseClubInput(entry.payload) };
}
export function demoSetupInventory() {
  return dataset.clubs.map(c=>({number:c.number,name:c.payload.name,university:c.university.name,status:c.payload.status,meetings:c.payload.meetings.length,logo:Boolean(c.logoPngBase64)}));
}
export function matchesDemoPayload(record: Club, number: number) {
  const {payload:p}=demoSetupEntry(number);
  if (dataset.protectedBaselineClubIds.includes(record.club_id) || record.name!==p.name || record.university_id!==p.university_id || record.status!==p.status || record.description!==p.description || !record.description.includes(dataset.operationId)) return false;
  const official=record.categories.filter(t=>t.tag_origin==="official").map(t=>t.category_id).sort((a,b)=>a-b);
  const custom=record.categories.filter(t=>t.tag_origin==="custom").map(t=>t.category_name).sort();
  const meetings=(rows: typeof record.meetings)=>rows.map(m=>[m.day_of_week,m.start_time.slice(0,5),m.end_time?.slice(0,5)??null,m.building??"",m.room??""]).map(m=>JSON.stringify(m)).sort();
  const links=(rows: typeof record.links)=>rows.map(l=>JSON.stringify([l.link_type,l.url])).sort();
  return record.categories.length===official.length+custom.length && JSON.stringify(official)===JSON.stringify([...p.categories].sort((a,b)=>a-b)) && JSON.stringify(custom)===JSON.stringify([...p.custom_tags].sort()) && JSON.stringify(meetings(record.meetings))===JSON.stringify(meetings(p.meetings)) && JSON.stringify(links(record.links))===JSON.stringify(links(p.links));
}
export const demoOperationId=dataset.operationId;
