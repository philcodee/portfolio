/* Career Timeline (css/components/timeline.css).
   Figma: About Page → Career Timeline (366:1846).

     <script src="js/timeline.js" defer></script>

   Filters: one tag is pressed at a time; the chart gets
   data-filter, and the CSS fades the other lanes.

   Spans: pressing one marks it (aria-pressed) and fills the
   detail panel. If the page has <template id="detail-NAME"> for
   the span's data-detail="NAME", that's the panel's content. The
   span that starts pressed uses what's already in the panel.
   Otherwise the panel shows what the span itself says: its dates
   and name. Only Cover Whale has written detail so far. */

(() => {
  const chart = document.querySelector('.timeline');
  const panel = document.querySelector('.tl-detail');
  if (!chart || !panel) return;

  const filters = [...document.querySelectorAll('.tl-filters button')];
  filters.forEach((button) => button.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    const filter = button.dataset.filter;
    if (filter === 'all') delete chart.dataset.filter;
    else chart.dataset.filter = filter;
  }));

  const spans = [...chart.querySelectorAll('.tl-span')];

  const show = (span) => {
    spans.forEach((s) => s.setAttribute('aria-pressed', String(s === span)));
    const template = document.getElementById('detail-' + span.dataset.detail);
    if (template) {
      panel.replaceChildren(template.content.cloneNode(true));
      return;
    }
    const summary = document.createElement('div');
    summary.className = 'tl-detail-summary';
    const dates = document.createElement('p');
    dates.className = 'section-label';
    dates.textContent = span.querySelector('.tl-span-dates').textContent;
    const name = document.createElement('h3');
    name.textContent = span.querySelector('.tl-span-name').textContent;
    summary.append(dates, name);
    panel.replaceChildren(summary);
  };

  // The panel ships with the selected span's detail in it (Cover
  // Whale, as in Figma). Keep a copy so it comes back when that span
  // is picked again.
  const first = spans.find((s) => s.getAttribute('aria-pressed') === 'true');
  if (first && !document.getElementById('detail-' + first.dataset.detail)) {
    const keep = document.createElement('template');
    keep.id = 'detail-' + first.dataset.detail;
    keep.content.append(...[...panel.childNodes].map((n) => n.cloneNode(true)));
    document.body.append(keep);
  }

  spans.forEach((span) => span.addEventListener('click', () => show(span)));
})();
