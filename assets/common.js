/* حماية: الموقع ما يتعرضش داخل موقع ثاني (iframe) */
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = "none"; } }

/* إعدادات عامة */
const WA_NUMBER = "218931789935"; // رقم واتساب الإدارة بالصيغة الدولية بدون + ولا 0
const FB_PAGE = "LibyaAI.Robotics"; // اسم صفحة الفيس

const months = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];
const fmt = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${months[m - 1]} ${y}`;
};
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
/* روابط آمنة فقط: روابط الموقع نفسه أو https أو mailto/tel */
const safeUrl = (u) => {
  const s = String(u || "").trim();
  if (!s) return "#";
  if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//")) return "#";
  return s;
};
const imgsOf = (p) =>
  p.images && p.images.length ? p.images : p.image ? [p.image] : [];
/* ترتيب المناشير: من الأقدم (فوق) للأحدث (تحت) حسب التاريخ — أوتوماتيك
   يقبل "2026-3-5" أو "2026-03-05". لو منشورين في نفس اليوم، يقعدوا بنفس ترتيبهم في posts.js */
const dateNum = (d) => {
  const [y, m, day] = String(d).split("-").map(Number);
  return (y || 0) * 10000 + (m || 0) * 100 + (day || 0);
};
/* المناشير كلها من data/posts.js */
const allPosts = () => POSTS;
const postsReady = Promise.resolve();
const sortedPosts = () =>
  allPosts()
    .map((p, i) => ({ p, i }))
    .sort((a, b) => dateNum(a.p.date) - dateNum(b.p.date) || a.i - b.i)
    .map((x) => x.p);
const postUrl = (p) => `post.html#${encodeURIComponent(p.id)}`;

const ICON = {
  ph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9.5 16.5h5"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/></svg>',
};

function cardHTML(p) {
  const imgs = imgsOf(p);
  return `
  <a class="act" href="${postUrl(p)}" data-id="${esc(p.id)}">
    <div class="act-media">
      ${imgs.length ? `<img src="${esc(safeUrl(imgs[0]))}" alt="" loading="lazy" decoding="async">` : `<div class="ph">${ICON.ph}</div>`}
      <span class="act-tag">${esc(p.type)}</span>
      ${p.sample ? '<span class="act-tag sample">مثال</span>' : ""}
      ${imgs.length > 1 ? `<span class="act-count">${ICON.cam}${imgs.length}</span>` : ""}
    </div>
    <div class="act-body">
      <span class="act-date">${fmt(p.date)}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.text)}</p>
      <span class="act-link">اقرأ المنشور ${ICON.arrow}</span>
    </div>
  </a>`;
}

/* الهيدر والقائمة والظهور التدريجي — مشتركة بين الصفحات */
{
  const head = document.querySelector(".site-head");
  const onScroll = () => head.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const nav = document.getElementById("nav"),
    menuBtn = document.getElementById("menuBtn");
  const setMenu = (o) => {
    nav.classList.toggle("open", o);
    menuBtn.classList.toggle("on", o);
    menuBtn.setAttribute("aria-expanded", o);
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia("(min-width:1021px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();
}
const rvObs = new IntersectionObserver(
  (es) =>
    es.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        rvObs.unobserve(en.target);
      }
    }),
  { threshold: 0.12 },
);
const reveal = (root) =>
  root.querySelectorAll(".rv:not(.in)").forEach((el) => rvObs.observe(el));
reveal(document);
