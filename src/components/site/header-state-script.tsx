// Decides whether the site header is see-through (Home, while the hero is behind it) or solid,
// without waiting for React. It runs inline at the top of <body>, before the header is painted,
// and keeps two attributes on <html> current on every scroll, resize and bfcache restore:
//   data-header="clear" | "solid"   — read by the .site-header rules in globals.css
//   data-header-scrolled             — set once the page has scrolled past 24px
// so the header is right on the first frame, after scroll restoration, after back/forward and
// even if the page's JavaScript is still loading. The header calls window.__nxHeader() after a
// client-side route change. data-header-ready (two frames after load) turns the colour
// transition on, so a page opened mid-scroll does not fade its strip in late.
const SCRIPT = `(function () {
  var d = document.documentElement;
  if (window.__nxHeader) return;
  var frame = 0;
  // Next keeps recently visited pages in the DOM (hidden) after client-side navigation, so only
  // the copy that is actually rendered counts.
  function shown(selector) {
    var all = document.querySelectorAll(selector);
    for (var i = 0; i < all.length; i++) if (all[i].getClientRects().length) return all[i];
    return null;
  }
  function update() {
    frame = 0;
    var header = shown("[data-site-header]");
    var height = header ? header.offsetHeight : 84;
    var hero = shown("[data-header-hero]");
    var clear;
    if (hero) clear = hero.getBoundingClientRect().bottom > height;
    else clear = location.pathname === "/" && document.readyState === "loading" && window.scrollY < window.innerHeight - height;
    d.setAttribute("data-header", clear ? "clear" : "solid");
    if (window.scrollY > 24) d.setAttribute("data-header-scrolled", "");
    else d.removeAttribute("data-header-scrolled");
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.__nxHeader = update;
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", update);
  document.addEventListener("DOMContentLoaded", update);
  addEventListener("load", function () {
    update();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { d.setAttribute("data-header-ready", ""); });
    });
  });
  update();
})();`;

export function HeaderStateScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
