// Bandeau affiché en haut de chaque page archivée.
//
// aspirer.sh insère dans chaque page HTML de archives/<id>/ une ligne relative, par ex.
//   <script src="../../banner.js" charset="utf-8" defer></script>
// Le texte se modifie ici, sans réaspirer les sites. Le nom du site et la date de
// collecte sont lus dans archives.json (entrée dont l'« id » est le nom du dossier).
//
// Toutes les adresses sont calculées à partir de celle de ce fichier : le site
// fonctionne à la racine d'un domaine comme dans un sous-dossier (/archives-web/…).
//
// Le bandeau reste fixé en haut de l'écran. On peut le replier ; il se déplie de
// nouveau à chaque changement de page (l'état n'est pas mémorisé).
// Il est rendu dans un Shadow DOM : les styles du site archivé ne l'atteignent pas,
// et les siens ne débordent pas sur le site.

(() => {
  if (window.top !== window.self) return; // pas de bandeau dans les cadres (frame, iframe)
  if (document.querySelector('enc-archive-banner')) return;

  // Racine du site = dossier qui contient banner.js
  const script = document.currentScript || document.querySelector('script[src$="banner.js"]');
  if (!script) return;
  const base = new URL('.', script.src);

  // L'élément hôte, placé juste avant <body>, réserve dans la page la hauteur du
  // bandeau ; le bandeau lui-même est en position fixe.
  const host = document.createElement('enc-archive-banner');
  const root = host.attachShadow({ mode: 'open' });

  // Gabarit fixe, sans donnée : les informations du JSON sont ajoutées avec textContent.
  root.innerHTML = `
    <style>
      :host {
        all: initial;
        display: block;
        height: var(--banner-height, auto);
      }
      .bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 2147483647;
        font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        color: #1b1b1b;
        background: #f4f1ea;
        border-bottom: 1px solid #1b1b1b;
      }
      .inner {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-template-areas: "home text toggle";
        align-items: center;
        gap: 8px 32px;
        padding: 12px 24px;
      }
      .home {
        grid-area: home;
        display: flex;
        align-items: center;
        gap: 12px;
        color: inherit;
        text-decoration: none;
      }
      .home img {
        display: block;
        width: auto;
        height: 44px;
      }
      .home__text {
        display: flex;
        flex-direction: column;
        line-height: 1.25;
      }
      .home__title {
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .home__sub {
        font-size: 13px;
        color: #59595c;
      }
      .home:hover .home__title {
        color: #bd122a;
        text-decoration: underline;
        text-underline-offset: 0.18em;
      }
      .text {
        grid-area: text;
        margin: 0;
      }
      .text a {
        font-weight: 600;
        color: inherit;
        text-decoration: underline;
        text-underline-offset: 0.18em;
      }
      .text a:hover {
        color: #bd122a;
      }
      .text a::after {
        content: " ↗";
      }
      .short {
        grid-area: text;
        display: none;
        margin: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 14px;
      }
      .label {
        margin-right: 8px;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #bd122a;
      }
      .toggle {
        grid-area: toggle;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 11px;
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        color: #1b1b1b;
        background: #ffffff;
        border: 1px solid #1b1b1b;
        border-radius: 6px;
        cursor: pointer;
      }
      .toggle:hover {
        color: #bd122a;
        border-color: #bd122a;
      }
      .toggle svg {
        width: 10px;
        height: 10px;
      }
      a:focus-visible,
      .toggle:focus-visible {
        outline: 2px solid #bd122a;
        outline-offset: 3px;
      }

      /* Bandeau replié : une ligne, avec le nom du site et la date */
      .is-collapsed .inner {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas: "text toggle";
        padding-block: 6px;
      }
      .is-collapsed .home,
      .is-collapsed .text {
        display: none;
      }
      .is-collapsed .short {
        display: block;
      }
      .is-collapsed .toggle svg {
        transform: rotate(180deg);
      }

      @media (max-width: 640px) {
        .inner {
          grid-template-columns: minmax(0, 1fr) auto;
          grid-template-areas:
            "home toggle"
            "text text";
          gap: 8px 16px;
          padding: 10px 16px;
        }
        .home img {
          height: 36px;
        }
        .text {
          font-size: 14px;
        }
      }

      @media print {
        :host {
          height: auto;
        }
        .bar {
          position: static;
        }
        .toggle {
          display: none;
        }
      }
    </style>
    <aside class="bar" aria-label="Information sur cette archive">
      <div class="inner">
        <a class="home">
          <img alt="" width="44" height="44">
          <span class="home__text">
            <span class="home__title">Archives Web</span>
            <span class="home__sub">École nationale des chartes</span>
          </span>
        </a>
        <p class="text" id="archive-details">
          <span class="label">Archive du web</span>
          Vous consultez une copie archivée <span class="what">d'un site web</span>.
          Certaines ressources ou fonctionnalités peuvent ne pas fonctionner.<span class="wayback"></span>
        </p>
        <p class="short">
          <span class="label">Archive du web</span>
          <span class="short__what">Copie archivée d'un site web</span>
        </p>
        <button class="toggle" type="button" aria-expanded="true" aria-controls="archive-details">
          <span class="toggle__label">Replier</span>
          <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false">
            <path d="M1 7l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.6"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>
  `;

  const bar = root.querySelector('.bar');
  const toggle = root.querySelector('.toggle');
  const toggleLabel = root.querySelector('.toggle__label');

  // Lien vers la page d'accueil et logo, relatifs à la racine du site
  root.querySelector('.home').href = base.href;
  root.querySelector('.home img').src = new URL('images/logos/enc-psl-small.svg', base).href;

  function setCollapsed(collapsed) {
    bar.classList.toggle('is-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggleLabel.textContent = collapsed ? 'Déplier' : 'Replier';
  }

  toggle.addEventListener('click', () => setCollapsed(!bar.classList.contains('is-collapsed')));

  // Retour arrière : le navigateur peut restituer la page telle qu'on l'a quittée.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setCollapsed(false);
  });

  // Les éléments du site en position fixe collés en haut de l'écran (menus, colonnes
  // latérales) passeraient sous le bandeau : on les décale de sa hauteur.
  const fixedTops = new Map(); // élément -> valeur d'origine de « top »

  function findFixed() {
    const height = bar.offsetHeight;
    for (const el of document.body.getElementsByTagName('*')) {
      if (fixedTops.has(el)) continue;
      const style = getComputedStyle(el);
      if (style.position !== 'fixed') continue;
      const top = parseFloat(style.top);
      if (!Number.isNaN(top) && el.getBoundingClientRect().top < height) fixedTops.set(el, top);
    }
  }

  // À chaque changement de hauteur (repli, largeur de la fenêtre) : place réservée,
  // éléments fixes du site, et marge des ancres pour qu'elles ne soient pas masquées.
  function sync() {
    const height = bar.offsetHeight;
    host.style.setProperty('--banner-height', `${height}px`);
    document.documentElement.style.scrollPaddingTop = `${height}px`;
    for (const [el, top] of fixedTops) el.style.setProperty('top', `${top + height}px`, 'important');
  }

  function insert() {
    if (!document.body) return;
    document.documentElement.insertBefore(host, document.body);
    findFixed();
    sync();
    new ResizeObserver(sync).observe(bar);
    // Une seconde passe une fois la page chargée, pour les éléments ajoutés par le site.
    window.addEventListener('load', () => {
      findFixed();
      sync();
    });
  }

  if (document.body) insert();
  else document.addEventListener('DOMContentLoaded', insert);

  // Nom du site et date de collecte, lus dans le catalogue.
  // Adresse de la page à partir de la racine du site : archives/<id>/…
  const [section, id] = location.pathname.startsWith(base.pathname)
    ? location.pathname.slice(base.pathname.length).split('/')
    : [];
  if (section !== 'archives') return;
  fetch(new URL('archives.json', base))
    .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
    .then((archives) => {
      const archive = archives.find((entry) => entry.id === id);
      if (!archive) return;

      const name = () => {
        const strong = document.createElement('strong');
        strong.textContent = `« ${archive.title} »`;
        return strong;
      };

      let collected = '';
      const date = new Date(archive.archived);
      if (archive.archived && !Number.isNaN(date.getTime())) {
        const day = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        collected = `, collectée le ${day}`;
      }
      let origin = '';
      try {
        origin = ` sur ${new URL(archive.url).host}`;
      } catch {
        // URL absente ou invalide : on s'en passe
      }

      root.querySelector('.what').replaceChildren('de ', name(), collected, origin);
      root.querySelector('.short__what').replaceChildren(name(), collected);

      // Capture du même site dans la Wayback Machine d'Internet Archive (facultatif)
      try {
        const wayback = new URL(archive.wayback);
        if (wayback.protocol === 'http:' || wayback.protocol === 'https:') {
          const link = document.createElement('a');
          link.href = wayback.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = "Wayback Machine d'Internet Archive";
          root.querySelector('.wayback').replaceChildren(' Voir aussi ce site dans la ', link, '.');
        }
      } catch {
        // pas de capture renseignée
      }
    })
    .catch(() => {
      // Catalogue indisponible : le texte générique reste affiché.
    });
})();
