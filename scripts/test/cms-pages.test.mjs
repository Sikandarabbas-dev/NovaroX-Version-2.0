// Website pages collection: seeds, section copy and the derived editor fields. No database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { complete } from "@/lib/cms/spec";
import { deriveFields } from "@/lib/cms/derive";
import { PAGE_COPY } from "@/lib/copy";
import { GENERIC_SECTIONS } from "@/lib/cms/sections/generic";
import {
  BUILTIN_PAGES,
  builtinPageSeed,
  newCustomPageData,
  pageDraftSchema,
  pageFields,
  pagePublishSchema,
  RESERVED_PAGE_SLUGS,
  upgradePageData,
  withBuiltinSections,
} from "@/lib/cms/collections/pages";

test("every built-in page seed is publishable and round-trips through complete()", () => {
  for (const page of BUILTIN_PAGES) {
    const seed = builtinPageSeed(page);
    const r = pagePublishSchema.safeParse(seed);
    assert.ok(r.success, `${page.slug}: ${JSON.stringify(r.error?.issues?.slice(0, 3))}`);
    assert.deepEqual(complete(pageFields(page.slug), seed, seed), seed, page.slug);
    assert.ok(seed.seo.title.length <= 70 && seed.seo.description.length <= 170, `${page.slug} SEO lengths`);
  }
});

test("section copy defaults: every entry belongs to a built-in section and derives editable fields", () => {
  const types = new Set(BUILTIN_PAGES.flatMap((p) => p.sections.map((s) => s.type)));
  for (const [type, copy] of Object.entries(PAGE_COPY)) {
    assert.ok(types.has(type), `${type} is not a built-in section`);
    assert.ok(deriveFields(copy.defaults, copy.options).some((f) => f.kind !== "hidden"), `${type} has nothing to edit`);
  }
});

test("section types are unique across pages and never clash with generic types", () => {
  const all = BUILTIN_PAGES.flatMap((p) => p.sections.map((s) => s.type));
  assert.equal(new Set(all).size, all.length);
  for (const g of GENERIC_SECTIONS) assert.ok(!all.includes(g.type));
});

test("generic sections: placeholders block publishing until filled", () => {
  const data = newCustomPageData("Careers");
  assert.ok(pageDraftSchema.safeParse(data).success);
  data.seo.description = "Work with NovaroX.";
  assert.ok(pagePublishSchema.safeParse(data).success, "an empty page with SEO is publishable");
  const text = { type: "text", hidden: false, ...structuredClone(GENERIC_SECTIONS.find((s) => s.type === "text").defaults) };
  data.sections.push(complete(GENERIC_SECTIONS.find((s) => s.type === "text").fields, text, text));
  data.sections[0].type = "text";
  assert.ok(!pagePublishSchema.safeParse(data).success, "a text section needs a heading");
  data.sections[0].heading = "Join the team";
  assert.ok(pagePublishSchema.safeParse(data).success);
});

test("no HTML or unsafe links in page content", () => {
  const data = newCustomPageData("Test");
  data.title = "<script>alert(1)</script>";
  assert.ok(!pageDraftSchema.safeParse(data).success);
  const d2 = newCustomPageData("Test");
  d2.sections = [{ type: "cta", hidden: false, heading: "Hi", headingAccent: "", eyebrow: "", text: "", primary: { label: "Go", href: "javascript:alert(1)" }, secondary: { label: "", href: "" }, backgroundImage: { src: "", alt: "" } }];
  assert.ok(!pageDraftSchema.safeParse(d2).success);
});

test("built-in sections missing from stored data are restored in code order", () => {
  const home = BUILTIN_PAGES.find((p) => p.slug === "home");
  const seed = builtinPageSeed(home);
  const stored = { ...seed, sections: seed.sections.filter((s) => s.type !== "home.about") };
  stored.sections.splice(1, 0, { type: "text", hidden: false, heading: "Extra" });
  const out = withBuiltinSections("home", stored);
  const types = out.sections.map((s) => s.type);
  assert.equal(types.length, seed.sections.length + 1);
  assert.equal(types.indexOf("home.about"), types.indexOf("home.services") + 1);
});

test("heroes and final CTAs: every page's are editable, headings use the accent markup", () => {
  for (const page of BUILTIN_PAGES) {
    // (The /services page has separate heading and highlighted-part fields.)
    for (const sec of page.sections.filter((s) => /\.(hero|cta)$/.test(s.type) && !s.type.startsWith("services."))) {
      assert.ok(PAGE_COPY[sec.type], `${sec.type} has no editable copy`);
      const fields = deriveFields(PAGE_COPY[sec.type].defaults, PAGE_COPY[sec.type].options);
      const heading = fields.find((f) => f.key === "heading" || f.key === "headingLines");
      assert.ok(heading, `${sec.type} heading`);
      assert.equal(heading.rich, false, `${sec.type} heading is plain text with **accent** marks`);
      assert.match(heading.hint, /double asterisks/, `${sec.type} heading hint`);
      for (const key of ["primaryLabel", "secondaryLabel"]) {
        const f = fields.find((x) => x.key === key);
        if (f) assert.equal(f.required, true, `${sec.type}.${key} required`);
      }
    }
  }
});

test("accent markup splits into plain and highlighted parts without empty pieces", async () => {
  const { accentParts } = await import("@/lib/copy/accent");
  assert.deepEqual(accentParts("Tell Us How **Your Industry** Works."), [
    { text: "Tell Us How ", accent: false },
    { text: "Your Industry", accent: true },
    { text: " Works.", accent: false },
  ]);
  assert.deepEqual(accentParts("Ready to **Go?**"), [{ text: "Ready to ", accent: false }, { text: "Go?", accent: true }]);
  assert.deepEqual(accentParts("No accent"), [{ text: "No accent", accent: false }]);
});

test("a page stored before a section's copy was editable gets that copy from the defaults", () => {
  const page = BUILTIN_PAGES.find((p) => p.slug === "about");
  const seed = builtinPageSeed(page);
  // As imported earlier: hero/cta sections held only type + hidden.
  const old = { ...seed, sections: seed.sections.map((s) => (/\.(hero|cta)$/.test(s.type) ? { type: s.type, hidden: s.hidden } : s)) };
  const out = complete(pageFields("about"), old, seed);
  assert.deepEqual(out, seed);
  // What the engine applies on restore/publish/schedule (and the public reader on every read).
  assert.deepEqual(upgradePageData("about", old), seed);
  assert.ok(pagePublishSchema.safeParse(upgradePageData("about", old)).success);
  assert.ok(pagePublishSchema.safeParse(out).success);
  // An emptied button label blocks publishing, an HTML heading is refused even as a draft.
  const bad = structuredClone(seed);
  bad.sections.find((s) => s.type === "about.cta").primaryLabel = "";
  assert.ok(!pagePublishSchema.safeParse(bad).success);
  bad.sections.find((s) => s.type === "about.cta").heading = "<b>Hi</b>";
  assert.ok(!pageDraftSchema.safeParse(bad).success);
});

test("Home: every section's copy is editable; layout-bound lists are fixed, design keys hidden", () => {
  const home = BUILTIN_PAGES.find((p) => p.slug === "home");
  for (const sec of home.sections) assert.ok(PAGE_COPY[sec.type], `${sec.type} has no editable copy`);
  const fieldsOf = (type) => deriveFields(PAGE_COPY[type].defaults, PAGE_COPY[type].options);
  const list = (type, key) => fieldsOf(type).find((f) => f.key === key);
  for (const [type, key, n] of [["home.services", "services", 6], ["home.process", "steps", 6], ["home.pricing", "plans", 3], ["home.about", "pillars", 3]]) {
    assert.equal(list(type, key).kind, "list", `${type}.${key}`);
    assert.equal(list(type, key).fixed, true, `${type}.${key} is fixed`);
    assert.equal(PAGE_COPY[type].defaults[key].length, n);
  }
  const hidden = (type, key, sub) => list(type, key).fields.find((f) => f.key === sub).kind === "hidden";
  assert.ok(hidden("home.services", "services", "slug") && hidden("home.services", "services", "index"));
  assert.ok(hidden("home.process", "steps", "icon") && hidden("home.pricing", "plans", "featured"));
  assert.equal(list("home.services", "services").fields.find((f) => f.key === "image").kind, "image");
  // An emptied price blocks publishing.
  const seed = builtinPageSeed(home);
  const bad = structuredClone(seed);
  bad.sections.find((s) => s.type === "home.pricing").plans[1].price = "";
  assert.ok(!pagePublishSchema.safeParse(bad).success);
  // Pages stored before the Home copy existed get it from the defaults.
  const old = { ...seed, sections: seed.sections.map((s) => (s.type === "home.faq" ? s : { type: s.type, hidden: false })) };
  assert.deepEqual(upgradePageData("home", old), seed);
});

test("reserved page addresses cover the site's own routes", () => {
  for (const s of ["admin", "api", "blogs", "about", "services", "book-a-call", "privacy", "contact"]) assert.ok(RESERVED_PAGE_SLUGS.has(s), s);
});

test("every designed section on every page has editable copy (only Team is managed elsewhere)", () => {
  const managedElsewhere = new Set(["about.team"]); // the Team collection (/admin/team)
  for (const page of BUILTIN_PAGES) {
    for (const sec of page.sections) {
      if (managedElsewhere.has(sec.type)) continue;
      assert.ok(PAGE_COPY[sec.type], `${page.slug}: ${sec.type} has no editable copy`);
    }
    // A page stored before its sections' copy existed gets every section's copy from the defaults.
    const seed = builtinPageSeed(page);
    const old = { ...seed, sections: seed.sections.map((s) => ({ type: s.type, hidden: s.hidden })) };
    assert.deepEqual(upgradePageData(page.slug, old), seed, page.slug);
  }
});

test("copy defaults are plain data: no functions, components or HTML", () => {
  const walk = (v, path) => {
    assert.notEqual(typeof v, "function", path);
    if (typeof v === "string") assert.ok(!/<\/?[a-z][^>]*>/i.test(v), `${path} contains HTML`);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  for (const [type, copy] of Object.entries(PAGE_COPY)) walk(copy.defaults, type);
});

test("overlay keeps code-only values and length; plain drops components", async () => {
  const { overlay, plain } = await import("@/lib/copy/plain");
  const Icon = () => null;
  const code = [{ id: "a", icon: Icon, title: "A" }, { id: "b", icon: Icon, title: "B" }];
  const out = overlay(code, [{ title: "A2" }]);
  assert.equal(out.length, 2);
  assert.deepEqual([out[0].id, out[0].icon, out[0].title, out[1].title], ["a", Icon, "A2", "B"]);
  assert.deepEqual(overlay(code, undefined), code);
  assert.equal(overlay(code, [{ title: "x" }, { title: "y" }, { title: "extra" }]).length, 2);
  assert.deepEqual(plain(code), [{ id: "a", title: "A" }, { id: "b", title: "B" }]);
});

test("accent option marks extra paths as highlight text, links stay rich text", () => {
  const field = (type, key) => deriveFields(PAGE_COPY[type].defaults, PAGE_COPY[type].options).find((f) => f.key === key);
  assert.equal(field("dm.intro", "cardText").rich, false);
  assert.ok(field("dm.intro", "cardText").hint);
  assert.equal(field("gd.why", "text").rich, true);
  assert.equal(field("abs.integration", "note").rich, true);
  // Lists that carry design data per item (previews, icons, diagram spots) are fixed.
  const list = (type, key) => field(type, key);
  for (const [type, key] of [["gd.services", "services"], ["abs.apps", "views"], ["abs.integration", "nodes"], ["abs.solutions", "areas"]]) {
    assert.equal(list(type, key).fixed, true, `${type}.${key}`);
  }
  assert.notEqual(list("gd.toolkit", "otherTools").kind, "hidden");
});

test("industry names and images edited on the Industries page reach every page that shows them", async () => {
  const { industryProfiles } = await import("@/lib/copy/industries");
  const page = BUILTIN_PAGES.find((p) => p.slug === "industries");
  const seed = builtinPageSeed(page);
  const base = industryProfiles(seed.sections);
  assert.deepEqual(industryProfiles(null), base);
  const edited = structuredClone(seed);
  edited.sections.find((s) => s.type === "ind.grid").industries[0].name = "Renamed sector";
  const out = industryProfiles(edited.sections);
  assert.equal(out[0].name, "Renamed sector");
  assert.equal(out.length, base.length);
  assert.equal(out[1].name, base[1].name);
});
