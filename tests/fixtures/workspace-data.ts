import { createHmac } from "node:crypto";
import type { WorkspaceClub } from "../../components/club-workspace";
// Entirely local UI fixtures. These identifiers/credentials are not valid on Supabase.
export type Scenario = "one" | "multiple" | "empty";
export const fixtureKey = "sb_publishable_local_ui_fixture";
const signingKey = "huddle-local-ui-fixture-not-a-real-secret";
export function fixtureUser(scenario: Scenario) {
  return { id: `00000000-0000-4000-8000-${scenario === "one" ? "000000000001" : scenario === "multiple" ? "000000000002" : "000000000003"}`, email: `${scenario}@organizers.example`, aud: "authenticated", role: "authenticated", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, created_at: "2026-11-28T00:00:00Z" };
}
export function fixtureSession(scenario: Scenario, expired = false) {
  const user = fixtureUser(scenario);
  const expires = Math.floor(Date.now()/1000)+(expired ? -60 : 3600);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: user.id, aud: "authenticated", role: "authenticated", exp: expires, scenario })).toString("base64url");
  const signature = createHmac("sha256",signingKey).update(`${header}.${payload}`).digest("base64url");
  return { access_token: `${header}.${payload}.${signature}`, refresh_token: `local-ui-refresh-${scenario}`, token_type: "bearer", expires_in: 3600, expires_at: expires, user };
}
export function tokenScenario(value: string | undefined): Scenario | null {
  try {
    const token=value?.replace(/^Bearer /,""), parts=token?.split(".");
    if(!parts || parts.length!==3 || createHmac("sha256",signingKey).update(`${parts[0]}.${parts[1]}`).digest("base64url")!==parts[2]) return null;
    const payload=JSON.parse(Buffer.from(parts[1],"base64url").toString());
    return ["one","multiple","empty"].includes(payload.scenario) && payload.exp>Date.now()/1000 ? payload.scenario : null;
  } catch { return null; }
}
export function fixtureClubs(scenario: Scenario): WorkspaceClub[] {
  const clubs:WorkspaceClub[]=[
    {club_id:501,name:"Demo Robotics Collective",status:"active",description:"Build small projects, share ideas, and learn together. Local UI fixture, not a verified campus organization."},
    {club_id:502,name:"Demo Outdoor Society",status:"pending",description:"A welcoming place for weekend walks and fresh air. Local UI fixture for a profile still in progress."},
    {club_id:503,name:"Demo Creative Studio",status:"active",description:"Make space for art, photography, and creative experiments. Local UI fixture."},
    {club_id:504,name:"Demo Board Game Circle",status:"inactive",description:"An example community taking a break this term. Local UI fixture."},
  ];
  return scenario==="empty"?[]:scenario==="one"?clubs.slice(0,1):clubs;
}
