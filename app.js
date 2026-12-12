(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav: border once scrolled, highlight the section in view */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const links = [...document.querySelectorAll(".nav-links a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["research", "projects", "experience", "about", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  /* reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* resolution dial */
  const frames = ["3.0", "2.0", "1.5", "1.0", "0.6", "0.3"];
  frames.forEach((g) => { const i = new Image(); i.src = `assets/dial/gsd_${g}.jpg`; });
  const range = document.getElementById("gsd");
  const img = document.getElementById("gsdImg");
  const out = document.getElementById("gsdOut");
  const badge = document.getElementById("gsdBadge");
  const setDial = () => {
    const g = frames[+range.value];
    range.style.setProperty("--p", (range.value / 5) * 100 + "%");
    out.textContent = g + " m";
    badge.textContent = "GSD " + g + " m";
    img.classList.add("fading");
    const next = new Image();
    next.onload = () => { img.src = next.src; img.alt = `FlowSat generation at ${g} m ground sample distance`; img.classList.remove("fading"); };
    next.src = `assets/dial/gsd_${g}.jpg`;
  };
  range.addEventListener("input", setDial);
  range.style.setProperty("--p", "0%");

  /* hover previews: reveal on hover/focus/tap, cycle slides while open */
  document.querySelectorAll(".peek[data-cycle]").forEach((card) => {
    const slides = [...card.querySelectorAll(".slide")];
    const cap = card.querySelector(".cap-text");
    const pips = card.querySelector(".pips");
    slides.forEach(() => pips.appendChild(document.createElement("i")));
    let idx = 0, timer = null;
    const show = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-on", i === idx));
      [...pips.children].forEach((p, i) => p.classList.toggle("on", i === idx));
      cap.textContent = slides[idx].dataset.label;
    };
    const start = () => {
      if (timer || reduce || slides.length < 2) return;
      timer = setInterval(() => show(idx + 1), 2600);
    };
    const stop = () => { clearInterval(timer); timer = null; };
    show(0);
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", () => { if (!card.classList.contains("open")) stop(); });
    card.addEventListener("focus", start);
    card.addEventListener("blur", () => { card.classList.remove("open"); stop(); });
    card.addEventListener("click", () => {
      card.classList.toggle("open");
      if (card.classList.contains("open")) start(); else stop();
    });
  });

  /* BibTeX toggle + copy */
  const bibBtn = document.getElementById("bibBtn");
  const bib = document.getElementById("bib");
  bibBtn.addEventListener("click", () => {
    bib.hidden = !bib.hidden;
    bibBtn.setAttribute("aria-expanded", String(!bib.hidden));
  });
  const copy = async (text, el, done, label) => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    el.classList.add("copied");
    done.textContent = "Copied";
    setTimeout(() => { el.classList.remove("copied"); done.textContent = label; }, 1600);
  };
  document.querySelectorAll("[data-copy]").forEach((b) =>
    b.addEventListener("click", () => copy(document.getElementById(b.dataset.copy).textContent, b, b, "Copy")));
  document.querySelectorAll("[data-copy-text]").forEach((b) =>
    b.addEventListener("click", () => copy(b.dataset.copyText, b, b.querySelector(".email-hint"), "Copy")));
})();
