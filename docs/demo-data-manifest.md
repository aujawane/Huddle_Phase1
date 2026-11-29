# Huddle persistent demonstration-data manifest

Operation: **huddle-cs514-demo24-v1**. Target: **Huddle Development yftlnxqiqthfzeawxvzb**. Public application: https://huddle-phase1.vercel.app. Preview and Production share all data.

## Actual status

**Prepared; creation blocked. Zero new clubs, accounts, assignments, tags, meetings, locations, links or Storage objects have been created.** All requested payloads pass the existing application validation; every official tag ID and all three university IDs were retrieved from hosted Huddle. Local headed Chromium launched successfully, but the user stopped that approach before manager sign-in or creation. Its temporary context is closed. The owner approved a manager-only Preview setup page for manual sign-in/creation. Its implementation is being validated for Preview; no clubs have been created. See [setup instructions and security decisions](demo-setup-preview.md). Do not bypass this with service-role credentials, administrative inserts or manual ownership manipulation.

[Durable machine-readable manifest](demo-data-manifest.json) contains each complete payload, creation state and initially empty ID/ownership/asset receipts. [Ten-table baseline](demo-data-baseline.json) contains counts, primary keys and row fingerprints without raw manager names/emails. The baseline and operation identifier must never be overwritten on a retry. No creation failure occurred; creation has not been attempted. Post-creation public/private filtering verification has not run.

## Existing records to preserve

- Club **3**, Huddle Demonstration Club — Test Data, SDSU, active: predates this operation; excluded from adoption and cleanup.
- Club **8**, eLeet Coders Club, SDSU, active: existing user data; excluded from adoption and cleanup.
- No requested Demo: name already exists. Target campuses: SDSU **1**, UC San Diego **2**, UCLA **5**. Hosted official catalog: **70** active official tags.

Baseline counts: university 10; club 2; category_type 17; category 144; club_category 4; location 2; meeting 2; manager 2; club_manager 2; club_link 2.

## Planned club inventory — no IDs assigned yet

| # | Requested name | University (ID) | New club ID | Planned status | Verified official tags (IDs) / planned customs | Planned schedule (campus-local) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Demo: AI Builders Club | San Diego State University (1) | **not created** | active | Artificial Intelligence [108], Software Development [117]; planned custom: Demo Project Showcase | Monday 17:00–18:00; Thursday 17:00–18:00 |
| 2 | Demo: Robotics Workshop | San Diego State University (1) | **not created** | active | Robotics [104], Engineering [100] | Tuesday 16:00–17:00 |
| 3 | Demo: Cyber Defense Lab | San Diego State University (1) | **not created** | active | Cybersecurity [119], Computer Science [101] | Thursday 17:00–18:00 |
| 4 | Demo: Startup Studio | San Diego State University (1) | **not created** | active | Entrepreneurship [28], Product Management [137] | Wednesday 18:00–19:00 |
| 5 | Demo: Film Collective | San Diego State University (1) | **not created** | active | Filmmaking [144], Creative Writing [49] | Friday 16:00–18:00; Wednesday 16:00–17:00 |
| 6 | Demo: Photo Walks | San Diego State University (1) | **not created** | active | Photography [42], Visual Arts [141] | Saturday 10:00–12:00 |
| 7 | Demo: Trail Explorers | San Diego State University (1) | **not created** | active | Hiking [55], Travel & Exploration [184] | Sunday 08:00–10:00 |
| 8 | Demo: Volleyball Club | San Diego State University (1) | **not created** | active | Volleyball [63], Fitness [54] | Tuesday 18:00–19:30 |
| 9 | Demo: Board Game Nights | San Diego State University (1) | **not created** | active | Board Games [2], Tabletop RPGs [10] | Friday 18:00–20:00; Saturday 18:00–20:00 |
| 10 | Demo: Cooking Club | San Diego State University (1) | **not created** | active | Cooking & Baking [182], Cultural Exchange [175] | Thursday 17:00–19:00 |
| 11 | Demo: Community Volunteers | San Diego State University (1) | **not created** | active | Volunteering [159], Food Security [94] | Saturday 09:00–11:00 |
| 12 | Demo: Language Exchange | San Diego State University (1) | **not created** | active | Language Exchange [7], International Students [73]; planned custom: Demo Campus Connections | Wednesday 15:00–16:00 |
| 13 | Demo: Music Makers | San Diego State University (1) | **not created** | active | Music [38], Music Production [46] | Monday 19:00–20:00 |
| 14 | Demo: Chess and Coffee | San Diego State University (1) | **not created** | active | Chess [11], Professional Networking [139] | Thursday 10:00–11:00 |
| 15 | Demo: Data Science Circle | University of California, San Diego (2) | **not created** | active | Data Science [109], Scientific Research [131] | Monday 08:00–09:00; Wednesday 14:00–15:00 |
| 16 | Demo: Ocean Sustainability Crew | University of California, San Diego (2) | **not created** | active | Sustainability [85], Volunteering [159] | Saturday 08:00–10:00; Tuesday 16:00–17:00 |
| 17 | Demo: Women in Computing | University of California, San Diego (2) | **not created** | active | Women in STEM [79], Software Development [117] | Thursday 18:00–19:00 |
| 18 | Demo: Esports Arena | University of California, San Diego (2) | **not created** | active | Esports [9], Video Games [179] | No recurring meetings (intentional active edge case) |
| 19 | Demo: Health Innovators | University of California, Los Angeles (5) | **not created** | active | Medicine & Healthcare [132], Entrepreneurship [28] | Tuesday 09:00–10:00 |
| 20 | Demo: Creative Design Guild | University of California, Los Angeles (5) | **not created** | active | Graphic Design [142], UI/UX Design [123] | Wednesday 14:00–15:00; Friday 10:00–11:00 |
| 21 | Demo: Social Impact Lab | University of California, Los Angeles (5) | **not created** | active | Social Justice [91], Civic Engagement [90] | Sunday 11:00–12:00 |
| 22 | Demo: Running and Wellness | University of California, Los Angeles (5) | **not created** | active | Running [64], Mental Health & Wellness [158] | Wednesday 06:30–07:30; Saturday 07:00–08:00 |
| 23 | Demo: Unpublished Robotics Club | San Diego State University (1) | **not created** | pending | Robotics [104], Engineering [100] | Tuesday 15:00–16:00 |
| 24 | Demo: Paused Book Club | San Diego State University (1) | **not created** | inactive | Reading & Books [183], Creative Writing [49] | Thursday 17:00–18:00 |

All descriptions explicitly say the listing is fictional and created for the Huddle CS 514 demonstration, with no university recognition, real membership or reserved room claimed. All meeting locations begin Demo location and state not reserved; room text is Demo only — no room reserved. Eight selected clubs have an **Example placeholder website** link to example.com.

## Expected changes, not completed changes

- **24 clubs**: SDSU 14 active + pending + inactive; UCSD four active; UCLA four active.
- **24 owner assignments**, created only by the existing authenticated save_club transaction; no existing assignment changes. Manager table: zero additions for an existing manager or one new profile if this authenticated user has never created a club. No Auth account creation is authorized or planned.
- **48 official + two custom assignments** (50 total); two new custom tags: Demo Project Showcase and Demo Campus Connections. Both pass current policy and had no existing exact match during the read-only check. Recheck before creation. Existing official/legacy category identities remain unchanged.
- **30 meetings**, **23 new unique demonstration locations**, **eight links**, **six logo objects**. Esports Arena intentionally has no recurring meeting. Multiple meetings exist for several other clubs.
- Original university/category_type rows remain unchanged. Original rows in every public table must retain their baseline key/fingerprint, except no existing-row mutation is intended. Intended appended rows must exactly match manifest receipts; never mistake them for unauthorized modifications.

## Ownership, durability and interrupted-run recovery

Manager ownership reference is **not yet established**. Record only the authenticated owner's manager ID and resulting owner-assignment keys, not passwords, tokens or email addresses. The existing save_club wrapper requires auth.uid; base creation creates/looks up that manager and assigns owner only to the newly created club. Active clubs require an active official tag; limits are eight total/three custom tags. Meeting limits, weekdays (Sunday=0), valid time pairs and safe link rules remain unchanged. Logo upload requires that same assigned manager and uses existing image validation/private Storage policies.

Before any create action, durably record an intent for that exact manifest entry. After save, resolve the new ID and assignment, persist them immediately, then capture meeting/location/link/custom-tag IDs and logo receipts. Record success or exact failure per entry. Unique (university_id,name) protects against duplicate creates.

On resumption, never overwrite this baseline, initialize a new operation, or blindly rerun all creates. Check saved IDs first; if an intent lacks a receipt, reconcile by exact campus/name, the description's operation marker, absence from baseline, and the authenticated owner's actual assignment. Adopt only a creation attributable to this operation, without rewriting it. Any unmanifested pre-existing name collision or conflicting ownership stops that entry for review. Never rename, edit, adopt or reassign an unrelated existing club.

## Original logos: prepared locally, not uploaded

Six generic code-native vector designs, rendered to PNG, use simple geometric symbols with a visible DEMO label and no university marks. They are original assets for this dataset.

- Demo: AI Builders Club: [PNG](demo-logos/demo-1.png), [original SVG](demo-logos/demo-1.svg). Storage path: **none** (not uploaded).
- Demo: Robotics Workshop: [PNG](demo-logos/demo-2.png), [original SVG](demo-logos/demo-2.svg). Storage path: **none** (not uploaded).
- Demo: Film Collective: [PNG](demo-logos/demo-5.png), [original SVG](demo-logos/demo-5.svg). Storage path: **none** (not uploaded).
- Demo: Trail Explorers: [PNG](demo-logos/demo-7.png), [original SVG](demo-logos/demo-7.svg). Storage path: **none** (not uploaded).
- Demo: Board Game Nights: [PNG](demo-logos/demo-9.png), [original SVG](demo-logos/demo-9.svg). Storage path: **none** (not uploaded).
- Demo: Data Science Circle: [PNG](demo-logos/demo-15.png), [original SVG](demo-logos/demo-15.svg). Storage path: **none** (not uploaded).

PNG checksums are in the JSON manifest. Upload only through the assigned manager's existing logo form; record the resulting club-ID/UUID WebP path after successful upload. Other clubs intentionally retain logo fallbacks.

## Required read-only verification after creation

Check exact active club sets per university, official-interest OR matching, AND across independent filters, keyword name/description matches, custom-tag keyword discovery, each day/time containment and multiple-slot OR semantics, actual SDSU pagination (>12 active demos), profiles/meeting locations/example links/logos, zero duplicate campus/name pairs, and manager access to the two private clubs with no anonymous discovery/profile leakage. Compare all original keys/fingerprints with baseline and reconcile only the expected new rows against receipts. Record actual results and exceptions; nothing here claims hosted creation or successful post-seed tests.

## Exact owner-scoped cleanup plan — NEVER EXECUTE without separate instruction

1. Use **only createdClubIds recorded by this operation**, never the planned names, a broad Demo prefix, all clubs at a university or baseline IDs 3/8. The current createdClubIds list is empty, so cleanup currently has no target.
2. In the legitimate owning manager session, confirm each recorded ID still belongs to that recorded manager and still has this operation marker. Stop on mismatch or signs that someone has repurposed the record.
3. Through the existing manager editor/delete flow, remove only that club after typing DELETE. The existing action removes its own club-ID-scoped uploads and invokes the ownership-checked delete_club RPC; related meetings, links, category assignments and club-manager assignments cascade. Never delete the manager profile or Auth account.
4. For uploaded assets, use only recorded storage paths under those exact club-ID prefixes. Confirm uploads are unused before any separately authorized retry; never delete the bucket or unrelated prefixes.
5. Locations and global custom tags may survive club deletion. Ordinary managers have no general taxonomy/location deletion workflow. Preserve them by default; any cleanup beyond club-owned assets needs a separately reviewed, narrowly scoped operation limited to the **recorded new IDs**, excluding every baseline key, and checking no meeting/category assignment references remain. For custom tags additionally require custom origin, the recorded origin_club_id and exact demo normalized name; for locations require the recorded university/building/room. Do not use service-role/admin deletion under this seed authorization.
6. Record each deletion/error and read-only postflight; do not broad-reset after partial failure. This request authorizes **persistent data**, so no automatic teardown or cleanup is permitted.

## Release boundaries

The separately approved Preview-only setup page reuses these prepared assets and existing authenticated transactions. SQL/migrations/RLS, Supabase Auth settings and Vercel configuration are unchanged. No account provisioning or hosted data writes have occurred. Production application code is unchanged. The owner will initiate creation after signing in to Preview.
