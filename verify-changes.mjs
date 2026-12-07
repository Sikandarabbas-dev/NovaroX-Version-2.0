// Smoke test for the Home / About / Contact redesign and /book-a-call.
//   node verify-changes.mjs                       (against `npm run dev` on :3000)
//   $env:BASE="http://localhost:3100"; node verify-changes.mjs   (against `next start`)
// Web3Forms is always mocked with page.route, so nothing is ever really sent.
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3000";
const results = [];
let web3Mode = "success";
const ok = (name, pass, extra = "") => {
  results.push({ name, pass });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const errors = [];
const track = (p) => {
  // The mocked save failure (HTTP 500 from /api/inquiry) is expected while inboxMode is "failure".
  p.on("console", (m) => m.type() === "error" && !(inboxMode === "failure" && m.text().includes("status of 500")) && errors.push(`${p.url()}: ${m.text()}`));
  p.on("pageerror", (e) => errors.push(`${p.url()}: ${e}`));
};
const page = await context.newPage();
track(page);

const web3Calls = [];
await context.route("https://api.web3forms.com/submit", async (route) => {
  web3Calls.push(JSON.parse(route.request().postData() || "{}"));
  await new Promise((r) => setTimeout(r, 400));
  if (web3Mode === "success") await route.fulfill({ json: { success: true, message: "ok" } });
  else await route.fulfill({ status: 500, json: { success: false, message: "fail" } });
});
// The forms also copy each submission to /api/inquiry (the admin inbox). Answer it here so test
// submissions never reach the database behind the server being tested.
const inboxCalls = [];
let inboxMode = "success";
await context.route("**/api/inquiry", async (route) => {
  inboxCalls.push(JSON.parse(route.request().postData() || "{}"));
  await new Promise((r) => setTimeout(r, 400));
  if (inboxMode === "success") await route.fulfill({ status: 201, json: { ok: true, id: "test" } });
  else await route.fulfill({ status: 500, json: { ok: false, error: "server" } });
});
await context.route("**/api/booking/availability", (route) => route.fulfill({ json: { ok: true, taken: [] } }));

const italicHeadings = (scopeExclude) =>
  page.evaluate((exclude) => {
    const bad = [];
    for (const el of document.querySelectorAll("main h1, main h2, main h3, main h1 *, main h2 *, main h3 *")) {
      if (exclude && el.closest(exclude)) continue;
      if (getComputedStyle(el).fontStyle === "italic") bad.push(el.textContent.trim().slice(0, 40));
    }
    return bad;
  }, scopeExclude);

const brokenImages = () =>
  page.evaluate(async () => {
    const imgs = [...document.querySelectorAll("img")];
    for (const img of imgs) {
      img.loading = "eager";
      img.scrollIntoView({ block: "center", behavior: "instant" });
    }
    await new Promise((r) => setTimeout(r, 1200));
    return imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
  });

// ---------------- Home ----------------
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
ok("home: one h1", (await page.locator("h1").count()) === 1);
const hero = await page.evaluate(() => {
  const h = document.querySelector("#top");
  const header = document.querySelector("header");
  return {
    cards: h.querySelectorAll("ul").length,
    lines: document.querySelectorAll(".hero-lights, .hero-line").length,
    h1: h.querySelector("h1").textContent.trim(),
    lead: h.querySelector("h1 + p").textContent.replace(/\s+/g, " ").trim(),
    bg: getComputedStyle(h).backgroundColor,
    eagleTop: h.querySelector(".hero-eagle").getBoundingClientRect().top,
    eagleBottom: h.querySelector(".hero-eagle").getBoundingClientRect().bottom,
    heroBottom: h.getBoundingClientRect().bottom,
    headerBg: getComputedStyle(header).backgroundColor,
    headerBorder: getComputedStyle(header).borderBottomColor,
    fit: h.offsetHeight <= innerHeight + 1,
  };
});
ok("home: hero feature cards removed", hero.cards === 0);
ok("home: no orange light lines in the hero", hero.lines === 0);
ok("home: hero heading + description unchanged", hero.h1 === "Transform your business with digital innovation." && hero.lead === "We combine digital marketing, web and e-commerce development, design and practical AI to help businesses in Pakistan and worldwide grow, compete and work smarter.", hero.lead);
ok("home: near-black hero", hero.bg === "rgb(3, 5, 10)", hero.bg);
ok("home: eagle runs behind the header and to the bottom", hero.eagleTop < 0 && hero.eagleBottom >= hero.heroBottom - 2, JSON.stringify(hero));
ok("home: hero fits one screen", hero.fit);
ok("home: header transparent at the top", hero.headerBg === "rgba(0, 0, 0, 0)" && hero.headerBorder === "rgba(0, 0, 0, 0)", hero.headerBg);
const headerBg = () => page.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor);
await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
await page.waitForTimeout(700);
ok("home: header stays transparent while over the hero", (await headerBg()) === "rgba(0, 0, 0, 0)");
await page.evaluate(() => window.scrollTo({ top: document.querySelector("#top").offsetHeight, behavior: "instant" }));
await page.waitForTimeout(700);
const scrolledBg = await headerBg();
ok("home: header gains its strip past the hero", scrolledBg !== "rgba(0, 0, 0, 0)", scrolledBg);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(700);
ok("home: header transparent again back at the top", (await headerBg()) === "rgba(0, 0, 0, 0)");
{
  // Loading mid-page: strip present straight away (no late fade-in); at the top: transparent on the first frame.
  const p2 = await context.newPage();
  await p2.goto(`${BASE}/#services`, { waitUntil: "networkidle" });
  await p2.waitForTimeout(150);
  ok("home: deep-linked load shows the strip", (await p2.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor)) !== "rgba(0, 0, 0, 0)");
  await p2.close();
  const p3 = await context.newPage();
  await p3.goto(`${BASE}/`, { waitUntil: "commit" });
  await p3.waitForSelector("header");
  ok("home: header transparent from the first render", (await p3.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor)) === "rgba(0, 0, 0, 0)");
  await p3.close();
}ok("home: no italic headings", (await italicHeadings()).length === 0, (await italicHeadings()).join(" | "));
ok("home: no falling particles/beams", (await page.locator(".about-particle, .about-beam").count()) === 0);
ok("home: placeholder testimonials removed", (await page.getByText("Editable sample").count()) === 0);
// Client logo marquee: two rows, opposite directions, seamless, original colours.
const logos = await page.evaluate(() => {
  const s = document.querySelector('[aria-labelledby="clients-heading"]');
  const tracks = [...s.querySelectorAll(".logo-marquee-track")].map((t) => {
    const lis = [...t.children];
    const half = lis.length / 2;
    const w = (l) => l.getBoundingClientRect().width + parseFloat(getComputedStyle(l).marginRight);
    const a = lis.slice(0, half).reduce((n, l) => n + w(l), 0);
    const b = lis.slice(half).reduce((n, l) => n + w(l), 0);
    return { anim: getComputedStyle(t).animationName, a, b, row: t.parentElement.clientWidth, hiddenCopies: lis.slice(half).every((l) => l.getAttribute("aria-hidden") === "true") };
  });
  const imgs = [...s.querySelectorAll("img")];
  return {
    tracks,
    named: imgs.filter((i) => i.alt).length,
    filtered: imgs.filter((i) => getComputedStyle(i).filter !== "none" || getComputedStyle(i).mixBlendMode !== "normal").length,
    alpha: imgs.find((i) => i.alt === "Alpha Solutions")?.getAttribute("src") || "",
    tileH: s.querySelector(".logo-marquee-track > li").getBoundingClientRect().height,
  };
});
ok("home: 12 named client logos (copies hidden from AT)", logos.named === 12 && logos.tracks.every((t) => t.hiddenCopies));
ok("home: logo rows move in opposite directions", logos.tracks.map((t) => t.anim).join() === "marquee-left,marquee-right");
ok("home: logo loops are seamless (equal halves)", logos.tracks.every((t) => Math.abs(t.a - t.b) < 0.5));
ok("home: one copy is wider than the row (no visible duplicates)", logos.tracks.every((t) => t.a >= t.row), logos.tracks.map((t) => `${Math.round(t.a)}/${t.row}`).join(" "));
ok("home: logos have no filters or blend modes", logos.filtered === 0);
ok("home: Alpha Solutions uses the supplied artwork", logos.alpha.includes("alpha-solutions.png"), logos.alpha);
ok("home: compact logo tiles", logos.tileH <= 70, `${logos.tileH}px`);

// How we work: six-card fan
await page.locator("#process").scrollIntoViewIfNeeded();
const fanButtons = page.locator("#process ol").first().locator("button");
ok("home: six process cards", (await fanButtons.count()) === 6);
const poses = () => page.locator("#process ol").first().locator("> li").evaluateAll((ls) => ls.map((l) => l.style.transform));
const idle = await poses();
await page.locator("#process ol").first().locator("> li").nth(2).hover({ position: { x: 40, y: 120 } });
await page.waitForTimeout(900);
ok("home: hovering a card opens it", (await fanButtons.nth(2).getAttribute("aria-expanded")) === "true");
await page.mouse.move(5, 5);
await page.waitForTimeout(1200);
ok("home: cards gather back when the pointer leaves", JSON.stringify(await poses()) === JSON.stringify(idle) && (await fanButtons.evaluateAll((b) => b.every((x) => x.getAttribute("aria-expanded") === "false"))));
await fanButtons.nth(4).focus();
await page.waitForTimeout(300);
ok("home: keyboard focus opens a card", (await fanButtons.nth(4).getAttribute("aria-expanded")) === "true");
await page.keyboard.press("Escape");
await page.waitForTimeout(200);
ok("home: Escape closes the card", (await fanButtons.nth(4).getAttribute("aria-expanded")) === "false");
await page.locator("body").focus();

// Hero artwork never blocks the CTA
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
const ctaHit = await page.evaluate(() => {
  const cta = document.querySelector("#top a.btn-primary").getBoundingClientRect();
  return !!document.elementFromPoint(cta.left + cta.width / 2, cta.top + cta.height / 2)?.closest("a.btn-primary");
});
ok("home: hero CTA is clickable", ctaHit);
// Services dropdown: same six destinations + CTA, opens on hover
await page.getByRole("button", { name: "Services", exact: true }).hover();
await page.waitForTimeout(400);
const menu = await page.locator("#services-menu a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
ok("header: services menu keeps its 6 links + CTA", JSON.stringify(menu) === JSON.stringify(["/services/digital-marketing", "/services/web-development", "/services/ecommerce-development", "/services/ai-automation", "/services/graphic-designing", "/services/ai-business-solutions", "/contact#inquiry-form"]), menu.join(","));
await page.mouse.move(5, 600);
await page.waitForTimeout(500);
const learnMore = await page.locator('#services a:has-text("Learn more")').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
ok("home: Learn more → service pages", learnMore.length === 6 && learnMore.every((h) => h.startsWith("/services/")), learnMore.join(","));
ok("home: hero CTA → inquiry form", (await page.getByRole("link", { name: /start your project/i }).getAttribute("href")) === "/contact#inquiry-form");
await page.locator("#industries").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: "Healthcare & Wellness" }).hover();
await page.waitForTimeout(700);
ok("home: industry panel swaps on hover", (await page.locator("#industry-panel h3").innerText()).includes("Healthcare"));
const homeBroken = await brokenImages();
ok("home: no broken images", homeBroken.length === 0, homeBroken.join(", "));

// Footer socials (shared component)
const socials = await page.locator("footer ul a[target=_blank]").evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("rel")]));
const expected = [
  "https://www.linkedin.com/company/novarox",
  "https://www.tiktok.com/@novarox_",
  "https://www.facebook.com/NovaroX",
  "https://www.sikandarabbas.me",
];
ok("footer: exact social URLs", JSON.stringify(socials.map((s) => s[0])) === JSON.stringify(expected), socials.map((s) => s[0]).join(", "));
ok("footer: socials use noopener noreferrer", socials.every((s) => s[1] === "noopener noreferrer"));

// ---------------- About ----------------
await page.goto(`${BASE}/about`, { waitUntil: "networkidle" });
ok("about: one h1", (await page.locator("h1").count()) === 1);
ok("about: header keeps its strip at the top", (await page.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor)) !== "rgba(0, 0, 0, 0)");
ok("about: h1 message", (await page.locator("h1").innerText()).includes("A digital partner built for the next decade"));
ok("about: mentions 2025", (await page.locator("main").innerText()).includes("2025"));
ok("about: no falling particles/beams", (await page.locator(".about-particle, .about-beam, .float-slow").count()) === 0);
ok("about: no italic headings outside the preserved Team section", (await italicHeadings("#team")).length === 0, (await italicHeadings("#team")).join(" | "));
ok("about: Team section present with 6 members", (await page.locator("#team article").count()) === 6);
const aboutServices = await page.locator('#services a[href^="/services/"]').count();
ok("about: six service links", aboutServices === 6);
ok("about: 4 process steps", (await page.locator("#approach ol > li").count()) === 4);
const aboutBook = page.getByRole("link", { name: /book a 15-minute call/i });
ok("about: booking CTA internal, same tab", (await aboutBook.getAttribute("href")) === "/book-a-call" && !(await aboutBook.getAttribute("target")));
const aboutBroken = await brokenImages();
ok("about: no broken images", aboutBroken.length === 0, aboutBroken.join(", "));

// ---------------- Contact ----------------
await page.goto(`${BASE}/contact`, { waitUntil: "networkidle" });
ok("contact: one h1", (await page.locator("h1").count()) === 1);
ok("contact: no italic headings", (await italicHeadings()).length === 0);
const bookLinks = await page.locator('a:has-text("Book a 15-minute call"), a:has-text("Book a 15-Minute Call")').evaluateAll((as) =>
  as.map((a) => [a.getAttribute("href"), a.getAttribute("target")]),
);
ok("contact: booking CTAs → /book-a-call, no new tab", bookLinks.length >= 2 && bookLinks.every(([h, t]) => h === "/book-a-call" && !t), JSON.stringify(bookLinks));
const contactSocials = await page.locator("main a[target=_blank]").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
ok("contact: socials incl. personal website", expected.every((u) => contactSocials.includes(u)), contactSocials.join(", "));

// Step 1 validation
await page.getByRole("button", { name: /continue/i }).click();
await page.waitForTimeout(300);
ok("form: step 1 blocks empty submit", (await page.locator("#name-error").count()) === 1 && (await page.locator("#country-error").count()) === 1);
ok("form: focus moves to first invalid field", (await page.evaluate(() => document.activeElement?.id)) === "name");
await page.fill("#name", "Test Person");
await page.fill("#email", "not-an-email");
await page.locator("#email").blur();
await page.waitForTimeout(150);
ok("form: email format validated", (await page.locator("#email-error").innerText()).includes("valid email"));
await page.fill("#email", "test@example.com");

// Country selector: search, alias, keyboard
await page.click("#country");
ok("country: list opens", (await page.locator('[role="listbox"] [role="option"]').count()) > 190);
await page.fill("#country", "uae");
await page.waitForTimeout(100);
ok("country: alias search (uae)", (await page.locator('[role="option"]').first().innerText()) === "United Arab Emirates");
await page.fill("#country", "pak");
await page.keyboard.press("Enter");
await page.waitForTimeout(100);
ok("country: Enter selects", (await page.inputValue("#country")) === "Pakistan");
await page.fill("#country", "zzzz");
ok("country: no-results message", await page.getByText(/no country matches/i).isVisible());
await page.keyboard.press("Escape");
await page.locator("#phone").focus();
await page.waitForTimeout(100);
ok("country: typed text never commits (value kept)", (await page.inputValue("#country")) === "Pakistan");
ok("form: phone optional", (await page.locator("#phone").getAttribute("aria-required")) === null);
await page.getByRole("button", { name: /continue/i }).click();
await page.waitForTimeout(500);

// Step 2
ok("form: step 2 shows services", await page.getByRole("heading", { name: "What do you need?" }).isVisible());
await page.getByRole("button", { name: /continue/i }).click();
await page.waitForTimeout(200);
ok("form: step 2 requires a service", await page.locator("#service-0-error").isVisible());
await page.locator('label[for="service-1"]').click();
await page.locator('label[for="service-6"]').click();
ok("form: multi-select works", (await page.locator('input[name="services"]:checked').count()) === 2);
await page.getByRole("button", { name: /back/i }).click();
await page.waitForTimeout(500);
ok("form: Back preserves step 1 values", (await page.inputValue("#name")) === "Test Person" && (await page.inputValue("#country")) === "Pakistan");
await page.getByRole("button", { name: /continue/i }).click();
await page.waitForTimeout(500);
ok("form: services preserved", (await page.locator('input[name="services"]:checked').count()) === 2);
await page.getByRole("button", { name: /continue/i }).click();
await page.waitForTimeout(500);

// Step 3 + submission
await page.selectOption("#budget", "$1,500 – $5,000");
await page.selectOption("#timeline", "Within 1 month");
await page.fill("#message", "too short");
await page.getByRole("button", { name: /send inquiry/i }).click();
await page.waitForTimeout(200);
ok("form: message min length", await page.locator("#message-error").isVisible());
await page.fill("#message", "We need a new website and a Google Ads campaign for our textile business.");

// The database save (/api/inquiry) decides the outcome; Web3Forms is only an optional email copy.
inboxMode = "failure";
await page.getByRole("button", { name: /send inquiry/i }).click();
await page.waitForTimeout(1200);
const alertText = (await page.locator('#inquiry-form [role="alert"]').innerText().catch(() => "")) || "";
ok("form: failed save → error shown, no success", alertText.includes("couldn't send") && !(await page.getByText("Thank you!").count()));
inboxMode = "success";
await page.getByRole("button", { name: /try again/i }).click();
ok("form: loading state + button disabled", await page.locator("#inquiry-form").getByRole("button", { name: /sending/i }).isDisabled());
await page.getByText("Thank you!").waitFor({ timeout: 5000 });
ok("form: thank-you only after the save succeeds", await page.getByText("Your inquiry has been successfully submitted. Our team will get back to you soon.").isVisible());
const sent = inboxCalls.at(-1);
ok("form: payload complete", sent.source === "contact_form" && sent.country === "Pakistan" && sent.services.includes("Web Development") && sent.budget && sent.timeline);

// ---------------- Book a call ----------------
await page.goto(`${BASE}/book-a-call`, { waitUntil: "networkidle" });
ok("booking: heading", (await page.locator("h1").innerText()) === "Book a 15-Minute Discovery Call");
ok("booking: back to Contact link", (await page.getByRole("link", { name: /back to contact/i }).count()) >= 1);
const iframe = await page.locator("iframe").count();
if (iframe) {
  ok("booking: provider embed shown", true);
} else {
  ok("booking: honest notice (request, confirmed by email)", await page.getByText(/we’ll email you to confirm the appointment/i).isVisible());
  ok("booking: no fixed Morning/Midday/Afternoon windows", !(await page.getByText(/^(Morning|Midday|Afternoon)$/).count()));
  await page.fill("#bk-timezone", "london");
  await page.keyboard.press("Enter");
  ok("booking: time zone search", (await page.inputValue("#bk-timezone")) === "Europe/London");
  ok("booking: 20 dates", (await page.locator('input[name="bk-day"]').count()) === 20);
  await page.getByRole("button", { name: /continue/i }).click();
  ok("booking: date required", await page.locator("#days-error").isVisible());
  await page.locator('input[name="bk-day"]:not([disabled])').first().locator("xpath=..").click();
  const slotLabels = await page.locator('input[name="bk-slot"]').evaluateAll((els) => els.map((e) => e.parentElement.innerText.trim()));
  ok("booking: exact 15-minute slots with end times", slotLabels.length > 0 && slotLabels.every((t) => /^\d\d:\d\d – \d\d:\d\d$/.test(t)), slotLabels.slice(0, 3).join(", "));
  await page.locator('input[name="bk-slot"]:not([disabled])').first().locator("xpath=..").click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(500);
  ok("booking: name placeholder has no sample name", (await page.getAttribute("#bk-name", "placeholder")) === "Your Name");
  await page.fill("#bk-name", "Test Person");
  await page.fill("#bk-email", "test@example.com");
  await page.click("#bk-country");
  await page.fill("#bk-country", "united k");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(500);
  ok("booking: review step", await page.getByRole("heading", { name: "Check and send your request" }).isVisible());
  inboxMode = "success";
  await page.getByRole("button", { name: /send call request/i }).click();
  await page.getByText("Thank you!").waitFor({ timeout: 5000 });
  ok("booking: thank-you after save, appointment still to be confirmed", await page.getByText(/call request has been successfully submitted\. We’ll be in touch to confirm your appointment/).isVisible());
  const call = inboxCalls.at(-1);
  ok("booking: saved payload has the exact slot", call.source === "call_request" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/.test(call.details.slotStart) && call.details.timezone === "Europe/London");
}

// ---------------- Responsive ----------------
for (const [w, h] of [[390, 844], [768, 1024], [1280, 800], [1920, 1080]]) {
  const p = await context.newPage();
  track(p);
  await p.setViewportSize({ width: w, height: h });
  for (const path of ["/", "/about", "/contact", "/book-a-call"]) {
    await p.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(`${w}px ${path}: no horizontal overflow`, overflow <= 0, `${overflow}px`);
  }
  await p.close();
}

// ---------------- Touch (mobile) ----------------
{
  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await touch.newPage();
  track(p);
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const deck = p.locator("#process ol").nth(1).locator("button");
  await deck.nth(1).tap();
  await p.waitForTimeout(500);
  ok("touch: tap opens a process card", (await deck.nth(1).getAttribute("aria-expanded")) === "true" && (await p.getByText("A positioning and channel plan").last().isVisible()));
  await deck.nth(3).tap();
  await p.waitForTimeout(500);
  ok("touch: tapping another card switches", (await deck.nth(1).getAttribute("aria-expanded")) === "false" && (await deck.nth(3).getAttribute("aria-expanded")) === "true");
  await deck.nth(3).tap();
  await p.waitForTimeout(500);
  ok("touch: tapping again closes it", (await deck.nth(3).getAttribute("aria-expanded")) === "false");
  await touch.close();
}

// ---------------- Reduced motion ----------------
{
  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await rm.newPage();
  track(p);
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const state = await p.evaluate(() => ({
    marquee: [...document.querySelectorAll(".logo-marquee-track")].map((t) => getComputedStyle(t).animationName),
    visibleLogos: [...document.querySelectorAll(".logo-marquee-track > li")].filter((l) => l.offsetParent).length,
    eagleAnim: getComputedStyle(document.querySelector(".hero-eagle")).animationName,
    processDescriptions: [...document.querySelectorAll("#process p")].filter((x) => x.offsetParent && x.textContent.length > 40).length,
  }));
  ok("reduced motion: logos still, each shown once", state.marquee.every((a) => a === "none") && state.visibleLogos === 12, JSON.stringify(state));
  ok("reduced motion: hero eagle static", state.eagleAnim === "none");
  ok("reduced motion: all six process steps readable", state.processDescriptions >= 6);
  await rm.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exitCode = 1;
