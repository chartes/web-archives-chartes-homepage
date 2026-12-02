// Page d'accueil : charge archives.json et affiche une carte par site archivé.
// Les textes viennent du JSON : ils sont insérés avec textContent, jamais comme du HTML.

const DATA_URL = 'archives.json';

const list = document.getElementById('archives');
const count = document.getElementById('archives-count');
const errorBox = document.getElementById('load-error');
const template = document.getElementById('card-template');

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url || '';
  }
}

// Adresse web (http ou https) ou null : écarte toute autre forme de lien venue du JSON.
function webUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function renderCard(archive) {
  const card = template.content.firstElementChild.cloneNode(true);
  const collected = Boolean(archive.archived);

  // Tant que la date de collecte n'est pas renseignée, la carte n'est pas un lien.
  const title = card.querySelector('.card__title');
  if (collected) {
    const link = document.createElement('a');
    link.className = 'card__link';
    link.href = `archives/${encodeURIComponent(archive.id)}/`;
    link.textContent = archive.title;
    title.append(link);
  } else {
    title.textContent = archive.title;
    card.classList.add('is-pending');
  }

  card.querySelector('.card__meta').textContent = collected
    ? `Collecté le ${formatDate(archive.archived)}`
    : 'Collecte en préparation';

  const fill = (selector, text) => {
    const el = card.querySelector(selector);
    if (text) el.textContent = text;
    else el.remove();
  };
  fill('.card__subtitle', archive.subtitle);
  fill('.card__description', archive.description);
  fill('.card__origin', archive.url ? `Site d'origine : ${hostOf(archive.url)}` : '');

  // Capture du même site dans la Wayback Machine d'Internet Archive (facultatif)
  const wayback = card.querySelector('.card__wayback');
  const waybackUrl = webUrl(archive.wayback);
  if (waybackUrl) {
    const link = document.createElement('a');
    link.href = waybackUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Wayback Machine';
    wayback.append('Voir aussi sur la ', link);
  } else {
    wayback.remove();
  }

  const img = card.querySelector('.card__media img');
  if (archive.image) img.src = archive.image;
  else img.remove(); // le cadre garde son fond neutre

  return card;
}

/* ---------- En-tête (repris de data.chartes.psl.eu) ---------- */

// Logos de l'en-tête, du plus grand au plus petit (tailles fixes).
const HEADER_LOGO_VARIANTS = ['', 'site-header--compact'];

// Bord gauche du contenu (introduction et cartes), en px dans la fenêtre.
function contentLeft() {
  const intro = document.querySelector('.intro');
  return intro ? intro.getBoundingClientRect().left : null;
}

// Logo long tant que le titre tient avec au moins 24px à sa gauche, sinon logo compact.
// Le titre s'aligne sur le contenu quand celui-ci commence assez loin du logo ;
// sinon il suit le logo à 80px, réduits jusqu'à 24px si la place manque.
function setupHeaderLogo() {
  const header = document.querySelector('.site-header');
  const inner = header && header.querySelector('.site-header__inner');
  const logo = header && header.querySelector('.site-header__logo');
  const title = header && header.querySelector('.site-header__title');
  if (!inner || !logo || !title) return;

  const fit = () => {
    const rootStyle = getComputedStyle(document.documentElement);
    const preferredGap = parseFloat(rootStyle.getPropertyValue('--header-logo-margin'));
    const target = contentLeft();
    const titleWidth = title.scrollWidth + 1; // scrollWidth est arrondi : 1px de sécurité

    for (const [index, variant] of HEADER_LOGO_VARIANTS.entries()) {
      header.classList.remove(...HEADER_LOGO_VARIANTS.filter(Boolean));
      if (variant) header.classList.add(variant);
      title.style.marginLeft = '';

      // Mesures après bascule : la largeur du logo compact suit la hauteur de l'en-tête.
      const style = getComputedStyle(inner);
      const minGap = parseFloat(style.columnGap);
      const logoRight = logo.getBoundingClientRect().right;
      const end = inner.getBoundingClientRect().right - parseFloat(style.paddingRight);
      const aligned = target !== null && target - logoRight >= preferredGap && target + titleWidth <= end;
      const gap = aligned ? target - logoRight : Math.min(preferredGap, end - titleWidth - logoRight);

      if (gap >= minGap) {
        title.style.marginLeft = `${gap - minGap}px`;
        return;
      }
      if (index === HEADER_LOGO_VARIANTS.length - 1) return; // titre tronqué au besoin
    }
  };

  new ResizeObserver(fit).observe(inner);
  if (document.fonts) document.fonts.ready.then(fit);
}

/* ---------- Cartes ---------- */

async function init() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const archives = await response.json();

    list.replaceChildren(...archives.map(renderCard));
    count.textContent =
      archives.length === 0 ? 'Aucune archive pour le moment'
      : archives.length === 1 ? '1 site archivé'
      : `${archives.length} sites archivés`;
  } catch (error) {
    console.error('archives.json :', error);
    errorBox.hidden = false;
  }
}

setupHeaderLogo();
if (list) init(); // les cartes n'existent que sur la page d'accueil
