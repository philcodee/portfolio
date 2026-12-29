/* "On this page" table of contents (css/components/toc.css).
   Figma: Components → Cell — Table of Contents (216:241).

   Builds itself from the page: one entry per h2 inside <main>.
   Each h2 needs an id, or gets one from its text.

     <script src="js/toc.js" defer></script>

   Closed: a button with one line per h2; the current section's
   line is black. Open: a card with the
   heading, a Close button and the list. The current section is
   marked (aria-current="location") as you scroll and when you
   pick one. On phones the card is a bottom sheet with a drag
   handle (a real button labelled Close) and no ×.
   Closes with: Close, the handle, Escape, a click outside (scrim),
   or a swipe down on the sheet. Choosing a section closes it only
   on phones; on desktop the card stays open on the pick. */

(() => {
  const headings = [...document.querySelectorAll('main h2')];
  if (headings.length < 2) return;

  const slug = (text) => text.toLowerCase().trim()
    .replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  headings.forEach((h) => { if (!h.id) h.id = slug(h.textContent); });

  const pad = (n) => String(n).padStart(2, '0');

  const toc = document.createElement('nav');
  toc.className = 'toc';
  toc.setAttribute('aria-labelledby', 'toc-heading');
  toc.innerHTML = `
    <div class="toc-scrim" hidden></div>
    <button class="toc-toggle" type="button" aria-expanded="false" aria-controls="toc-panel">
      <span class="visually-hidden">On this page</span>
      <span class="toc-lines" aria-hidden="true">${headings.map(() => '<span></span>').join('')}</span>
    </button>
    <div class="toc-panel" id="toc-panel" hidden>
      <button class="toc-handle" type="button" aria-label="Close" aria-expanded="true" aria-controls="toc-panel"></button>
      <div class="toc-header">
        <h2 id="toc-heading">On this page</h2>
        <button class="toc-close secondary" type="button" aria-label="Close" aria-expanded="true" aria-controls="toc-panel">→</button>
      </div>
      <ol class="toc-list">
        ${headings.map((h, i) => `
          <li><a href="#${h.id}"><span class="toc-num">${pad(i + 1)}</span><span class="toc-label">${h.textContent.trim()}</span></a></li>
        `).join('')}
      </ol>
    </div>
  `;
  document.body.appendChild(toc);

  const toggle = toc.querySelector('.toc-toggle');
  const panel = toc.querySelector('.toc-panel');
  const scrim = toc.querySelector('.toc-scrim');
  const links = [...toc.querySelectorAll('.toc-list a')];
  const lines = [...toc.querySelectorAll('.toc-lines span')];
  const phone = window.matchMedia('(max-width: 768px)');

  const setOpen = (open, { focus = false } = {}) => {
    panel.hidden = !open;
    scrim.hidden = !open;
    toc.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (focus) {
      const current = links.find((a) => a.hasAttribute('aria-current')) || links[0];
      (open ? current : toggle).focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(panel.hidden, { focus: panel.hidden }));
  toc.querySelectorAll('.toc-close, .toc-handle').forEach((b) =>
    b.addEventListener('click', () => setOpen(false, { focus: true })));
  scrim.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) setOpen(false, { focus: true });
  });

  // Current section. Picking one marks it straight away; scrolling
  // then keeps it in step: the last h2 above the middle of the screen.
  const mark = (index) => links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
    lines[i].classList.toggle('is-current', i === index);
  });

  let picked = false;
  links.forEach((a, i) => a.addEventListener('click', () => {
    mark(i);
    picked = true;
    // Desktop: the card stays open with the pick highlighted, and
    // closes only on Close, Escape or a click outside. Phones: the
    // sheet covers the page, so it closes to show the section.
    if (phone.matches) setOpen(false);
    setTimeout(() => { picked = false; }, 1000);   // let the jump finish first
  }));

  const update = () => {
    if (picked) return;
    const mid = window.innerHeight / 2;
    let current = 0;
    headings.forEach((h, i) => { if (h.getBoundingClientRect().top < mid) current = i; });
    mark(current);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  // Phone: swipe the sheet down to close it.
  let startY = null;
  panel.addEventListener('touchstart', (e) => {
    if (panel.scrollTop === 0) startY = e.touches[0].clientY;
  }, { passive: true });
  panel.addEventListener('touchmove', (e) => {
    if (startY !== null && e.touches[0].clientY - startY > 60) {
      startY = null;
      setOpen(false);
    }
  }, { passive: true });
  panel.addEventListener('touchend', () => { startY = null; });
})();
