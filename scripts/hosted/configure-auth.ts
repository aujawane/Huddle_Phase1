import { writeFile } from "node:fs/promises";
import { management, ref, testAdminClient } from "./management";
async function main() {
  const before = await management(`/projects/${ref}/config/auth`);
  const urls = ["http://localhost:3000/auth/callback", "http://localhost:3000/auth/callback?flow=recovery", "http://localhost:3000/auth/confirm", "http://127.0.0.1:3200/auth/callback", "http://127.0.0.1:3200/auth/callback?flow=recovery", "http://127.0.0.1:3200/auth/confirm"];
  const allowlist = [...new Set([...String(before.uri_allow_list ?? "").split(",").filter(Boolean), ...urls])].join(",");
  await management(`/projects/${ref}/config/auth`, "PATCH", { uri_allow_list: allowlist, password_min_length: 12 });
  const after = await management(`/projects/${ref}/config/auth`);
  await writeFile("docs/hosted-auth-settings.json", JSON.stringify({ project: ref, site_url: after.site_url, uri_allow_list: after.uri_allow_list, password_min_length: after.password_min_length, emailConfirmationRequired: !after.mailer_autoconfirm, customSmtpConfigured: Boolean(after.smtp_host) }, null, 2) + "\n");
  await testAdminClient();
  console.log("Huddle Development local auth redirects and minimum password length configured. Email confirmation remains enabled. Test admin client available in memory only.");
}
main().catch(() => { console.error("Auth configuration/test admin check failed; secrets suppressed."); process.exitCode = 1; });
