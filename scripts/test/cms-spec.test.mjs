// CMS field spec: schemas derived from a spec, safety rules, defaults/complete, and the blog and
// site-settings modules built on it. Pure functions: no database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { complete, defaultsOf, isSafeLink, isSafeImageSrc, objectSchema } from "@/lib/cms/spec";
import {
  articleToData,
  blogPostDraftSchema,
  blogPostPublishSchema,
  blogPostFallback,
  blogPostFields,
  dataToArticle,
  newArticleData,
  SEED_PREPARED_NOTE,
} from "@/lib/cms/collections/blog";
import { SEED_ARTICLES } from "@/lib/blog/seed";
import { siteSettingsPublishSchema, siteSettingsSeed } from "@/lib/cms/collections/site-settings";
import { slugifyTitle } from "@/lib/cms/slug";
import { teamDraftSchema, teamPublishSchema, teamSeed } from "@/lib/cms/collections/team";
import { TEAM } from "@/lib/team";

const fields = [
  { kind: "text", key: "title", label: "Title", required: true, max: 20 },
  { kind: "text", key: "note", label: "Note", max: 50 },
  { kind: "link", key: "href", label: "Link" },
  { kind: "group", key: "seo", label: "SEO", fields: [{ kind: "bool", key: "noindex", label: "Noindex" }] },
];

test("links and image addresses: only safe schemes", () => {
  for (const ok of ["/contact", "/contact#form", "#top", "https://example.com/x", "mailto:a@b.co", "tel:+923001234567"]) {
    assert.equal(isSafeLink(ok), true, ok);
  }
  for (const bad of ["javascript:alert(1)", "JavaScript:alert(1)", "data:text/html,x", "//evil.example", "vbscript:x"]) {
    assert.equal(isSafeLink(bad), false, bad);
  }
  assert.equal(isSafeImageSrc("/images/a.webp"), true);
  assert.equal(isSafeImageSrc("https://cdn.example.com/a.webp"), true);
  assert.equal(isSafeImageSrc("javascript:alert(1)"), false);
  assert.equal(isSafeImageSrc("data:image/svg+xml,<svg/>"), false);
});

test("schemas: no HTML in text, required only enforced when publishing", () => {
  const draft = objectSchema(fields, false);
  const publish = objectSchema(fields, true);
  assert.equal(draft.safeParse({ ...defaultsOf(fields), title: "" }).success, true);
  assert.equal(publish.safeParse({ ...defaultsOf(fields), title: "" }).success, false);
  assert.equal(draft.safeParse({ ...defaultsOf(fields), title: "<script>x</script>" }).success, false);
  assert.equal(draft.safeParse({ ...defaultsOf(fields), href: "javascript:alert(1)" }).success, false);
  assert.equal(draft.safeParse({ ...defaultsOf(fields), title: "x".repeat(21) }).success, false);
});

test("schemas: a field added after an item was saved doesn't block publishing", () => {
  const publish = objectSchema(fields, true);
  // Stored before "note" and "seo" existed: optional fields take their defaults…
  assert.equal(publish.safeParse({ title: "Saved earlier", href: "" }).success, true);
  // …but a missing required field is still reported.
  const missingRequired = publish.safeParse({ note: "", href: "" });
  assert.equal(missingRequired.success, false);
  assert.deepEqual(missingRequired.error.issues.map((i) => i.path.join(".")), ["title"]);
});

test("complete: keeps stored values, fills new fields from the fallback, then defaults", () => {
  const out = complete(fields, { title: "Kept" }, { title: "Ignored", note: "From fallback" });
  assert.deepEqual(out, { title: "Kept", note: "From fallback", href: "", seo: { noindex: false } });
});

test("blog: every code article round-trips and passes the publish schema", () => {
  for (const a of SEED_ARTICLES) {
    const data = articleToData(a);
    assert.equal(blogPostDraftSchema.safeParse(data).success, true, `${a.slug} draft`);
    const pub = blogPostPublishSchema.safeParse(data);
    assert.equal(pub.success, true, `${a.slug}: ${pub.success ? "" : JSON.stringify(pub.error.issues.slice(0, 3))}`);
    const back = dataToArticle(a.slug, data);
    for (const key of ["title", "excerpt", "category", "publishedAt", "updatedAt", "intro", "body", "sources", "related", "seoTitle", "description"]) {
      assert.deepEqual(back[key], a[key], `${a.slug}.${key}`);
    }
    assert.equal(back.preparedNote, SEED_PREPARED_NOTE);
  }
});

test("blog: articles stored before the preparation note existed keep it; new articles have none", () => {
  const slug = SEED_ARTICLES[0].slug;
  const stored = articleToData(SEED_ARTICLES[0]);
  delete stored.preparedNote;
  const filled = complete(blogPostFields([]), stored, blogPostFallback(slug));
  assert.equal(filled.preparedNote, SEED_PREPARED_NOTE);
  const fresh = newArticleData("A new article", "2026-12-07", "web-development");
  assert.equal(fresh.preparedNote, "");
  assert.equal(blogPostPublishSchema.safeParse(fresh).success, false, "an empty new article can't be published");
});

test("site settings: the seed is publishable", () => {
  const r = siteSettingsPublishSchema.safeParse(siteSettingsSeed());
  assert.equal(r.success, true, r.success ? "" : JSON.stringify(r.error.issues.slice(0, 3)));
});

test("team: the seed matches src/lib/team.ts and is publishable; profile links must be https", () => {
  const seed = teamSeed();
  assert.equal(seed.members.length, TEAM.length);
  seed.members.forEach((m, i) => {
    assert.equal(m.name, TEAM[i].name);
    assert.equal(m.photo.src, TEAM[i].image);
    assert.deepEqual(m.responsibilities, [...TEAM[i].responsibilities]);
    assert.equal(m.bio, "");
    assert.deepEqual(m.links, []);
  });
  assert.equal(teamPublishSchema.safeParse(seed).success, true);
  const withLink = structuredClone(seed);
  withLink.members[0].links = [{ platform: "linkedin", url: "http://example.com/in/x" }];
  assert.equal(teamPublishSchema.safeParse(withLink).success, false);
  withLink.members[0].links[0].url = "https://www.linkedin.com/in/example";
  assert.equal(teamPublishSchema.safeParse(withLink).success, true);
  withLink.members[0].links[0].url = "javascript:alert(1)";
  assert.equal(teamDraftSchema.safeParse(withLink).success, false);
});

test("slugs from titles", () => {
  assert.equal(slugifyTitle("SEO tips for shops!"), "seo-tips-for-shops");
  assert.equal(slugifyTitle("Café & Résumé Guide"), "cafe-and-resume-guide");
  assert.equal(slugifyTitle("  --Hello--  "), "hello");
});
