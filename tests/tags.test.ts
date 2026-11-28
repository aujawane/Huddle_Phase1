import { test } from "node:test";
import assert from "node:assert/strict";
import library from "../lib/official-tags.json";
import { demoCategories, demoCustomTags, demoClubs, matchesClub } from "../lib/demo-data";
import { cleanTagName, customTagError, normalizeTagName, tagSelectionError, tagProvenance } from "../lib/tags";
import { parseClubInput } from "../lib/validation";
test("curated library contains exactly 70 globally unique tags in eight groups", () => {
  assert.equal(library.length,8); assert.equal(library.flatMap((g) => g.tags).length,70);
  assert.equal(new Set(library.flatMap((g) => g.tags).map(normalizeTagName)).size,70);
});
test("custom names normalize case, compatibility characters and whitespace and reject malformed/abusive values", () => {
  assert.equal(normalizeTagName("  Ｒｏｂｏｔｉｃｓ   COMPETITIONS "),"robotics competitions");
  assert.equal(cleanTagName("  NASA   Makers "),"NASA Makers");
  for (const name of ["", "x", "x".repeat(41), "<script>", "https://evil.example", "bad\u200btag", "fuck this"]) assert.ok(customTagError(name),name);
  for (const name of ["Robotics Competitions", "3D Makers", "C++ Builders", "LGBTQ+ Crafts"]) assert.equal(customTagError(name),null,name);
});
test("selection limits include existing custom and pending drafts and enforce publication only", () => {
  const official=demoCategories[0], custom=demoCustomTags[0];
  assert.equal(tagSelectionError([],[],"pending"),null);
  assert.ok(tagSelectionError([],[],"active"));
  assert.ok(tagSelectionError([custom],[],"active"));
  assert.equal(tagSelectionError([official,custom],[],"active"),null);
  assert.ok(tagSelectionError(demoCategories.slice(0,9),[],"pending"));
  assert.ok(tagSelectionError([custom],["One","Two","Three"],"pending"));
  assert.equal(tagProvenance({ ...custom, origin_club_name: null }),"Club-created");
  assert.match(tagProvenance(official),/Official Huddle/);
  assert.equal(tagProvenance({ ...official, tag_origin: "legacy" }),"Legacy interest");
});
test("server payload accepts incomplete drafts and rejects forged raw limits and duplicate drafts", () => {
  const base={ university_id:1,name:"A club",description:"",status:"pending",categories:[],meetings:[],links:[] };
  assert.equal(parseClubInput(base).custom_tags.length,0);
  assert.throws(() => parseClubInput({ ...base, categories:[1,2,3,4,5,6,7,8,9] }));
  assert.throws(() => parseClubInput({ ...base, custom_tags:["One","Two","Three","Four"] }));
  assert.throws(() => parseClubInput({ ...base, custom_tags:["Robotics  Games"," ROBOTICS games "] }));
  assert.throws(() => parseClubInput({ ...base, custom_tags:["<script>"] }));
});
test("discovery matches official and club-created names with existing category OR / scheduling AND semantics", () => {
  const club=demoClubs[0];
  const search={ universityId:1, query:"Robotics Competitions", categories:[],slots:[],page:1 };
  assert.equal(matchesClub(club,search),true);
  assert.equal(matchesClub(club,{ ...search,categories:[2] }),false);
  assert.equal(matchesClub(club,{ ...search,categories:[1,2] }),true);
  assert.equal(matchesClub(club,{ ...search,slots:[{days:[0],start:"",end:""}] }),false);
});
