/* Site nav for pages on the new stylesheet (css/components/nav.css).
   Figma: Components → Global Nav. Logo + name, then three links.
   Pages still on brutalist-css.css keep loading /site-nav.js, the
   old dropdown nav; each page switches to this file as it migrates.

     <script src="js/site-nav.js"></script>
     <site-nav root=""></site-nav>      root = path back to the site root

   explore.html and about.html are pages in the Figma Screens that
   don't exist yet. */

customElements.define('site-nav', class extends HTMLElement {
  connectedCallback() {
    const root = this.getAttribute('root') || '';
    const here = window.location.pathname;
    const links = [
      ['Work', 'index.html'],
      ['Explore', 'explore.html'],
      ['About', 'about.html'],
    ];

    const isCurrent = (href) =>
      here.endsWith('/' + href) || (href === 'index.html' && here.endsWith('/'));

    const items = links.map(([label, href]) =>
      `<li><a href="${root}${href}"${isCurrent(href) ? ' aria-current="page"' : ''}>${label}</a></li>`
    ).join('');

    this.innerHTML = `
      <nav class="site-nav" aria-label="Site">
        <a class="site-nav-home" href="${root}index.html">
          <img src="${root}logo.svg" alt="" width="50" height="48">
          Phil Cote
        </a>
        <button class="site-nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav-links">Menu</button>
        <ul class="site-nav-links" id="site-nav-links">${items}</ul>
      </nav>
    `;

    // Phone width: the Menu button shows and hides the links.
    const toggle = this.querySelector('.site-nav-toggle');
    const setOpen = (open) => {
      this.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    };

    toggle.addEventListener('click', () => setOpen(!this.classList.contains('is-open')));

    document.addEventListener('click', (e) => {
      if (!this.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Widening past the breakpoint hides the button; don't leave it open.
    window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
      if (e.matches) setOpen(false);
    });
  }
});
