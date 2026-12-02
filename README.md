# Archives Web de l'École nationale des chartes – PSL

Site statique qui donne accès à des copies de sites web de l'École nationale des chartes - PSL (enc.sorbonne.fr). 

## Organisation

```text
index.html              page d'accueil (le dossier du projet est la racine du site web)
legal.html              mentions légales
styles.css
script.js               affiche les cartes à partir de archives.json
archives.json           liste des sites archivés (une entrée par site)
banner.js               bandeau affiché en haut des pages archivées
images/                 logo ENC-PSL et vignettes des cartes
archives/<id>/          copies aspirées (non versionnées)
collecte/               fichiers WARC et journaux de wget (non versionnés)
aspirer.sh              aspiration d'un site
```

## Ajouter un site

### 1. Crawl

```bash
./aspirer.sh theleme http://theleme.enc.sorbonne.fr/
```

- `theleme` est l'identifiant du site (minuscules, chiffres, tirets). Il donne le dossier
  `archives/theleme/`.
- Le script lance `wget` (une requête par seconde), convertit les liens pour la navigation
  dans la copie, y compris ceux des menus déroulants, puis ajoute le bandeau dans chaque
  page HTML. Tous les liens sont relatifs : le site fonctionne à la racine d'un domaine
  comme dans un sous-dossier (https://dh.chartes.psl.eu/archives-web/).
- Il produit aussi `collecte/<id>-<date>.warc.gz` : les pages telles que reçues, au format
  standard d'archivage du web. Ce fichier est à conserver à part.
- Suivre l'avancement : `tail -f collecte/<id>-<date>.log`.
- **Ne pas interrompre wget** : les liens ne sont convertis qu'à la fin. Pour une longue
  collecte, la lancer dans `tmux` ou `screen`.
- Le message « La sortie WARC ne fonctionne pas avec l'horodatage » est normal. Un code de
  sortie 8 signale seulement que des pages ont répondu en erreur (404…).

À la fin, le script affiche l'entrée à ajouter dans `archives.json`, avec la date de collecte.

Options utiles, à placer après l'URL :

- `--reject-regex '(order|sort)='` : ignorer des adresses qui se démultiplient (tris,
  filtres, calendriers). À ajouter si le journal montre des milliers d'URL presque identiques.
- `-e robots=off` : ignorer le `robots.txt` du site.

Pour refaire une collecte, supprimer d'abord `archives/<id>/`.

### 2. Déclarer le site dans `archives.json`

```json
{
  "id": "theleme",
  "title": "Theleme",
  "subtitle": "Techniques pour l'Historien en Ligne",
  "description": "Courte description du site.",
  "url": "http://theleme.enc.sorbonne.fr/",
  "archived": "2026-12-02",
  "wayback": "https://web.archive.org/web/20260210065733/http://theleme.enc.sorbonne.fr/",
  "image": "images/theleme.jpg"
}
```

| Champ | Contenu |
|---|---|
| `id` | nom du dossier dans `archives/` |
| `title` | titre de la carte et du bandeau |
| `subtitle`, `description` | facultatifs |
| `url` | adresse du site d'origine, affichée sans lien |
| `archived` | date de collecte (`AAAA-MM-JJ`). Tant qu'elle vaut `null`, la carte indique « Collecte en préparation » et n'est pas cliquable. |
| `wayback` | facultatif : adresse d'une capture du site dans la [Wayback Machine](https://web.archive.org/) d'Internet Archive, affichée en lien sur la carte et dans le bandeau. Pour la trouver, chercher l'URL du site sur web.archive.org, choisir une capture dans le calendrier et copier l'adresse (`https://web.archive.org/web/<horodatage>/<url>`). Vérifier qu'elle s'ouvre bien. |
| `image` | vignette, facultative (chemin depuis la racine du projet) |

### 3. Vignette (facultatif)

Une capture d'écran de la page d'accueil du site, en JPEG d'environ 800 px de large :

```bash
convert capture.png -resize 800x -strip -quality 82 images/<id>.jpg
```

### 4. Vérifier en local

Depuis le dossier du projet :

```bash
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000/>. Pour vérifier le fonctionnement dans un sous-dossier,
comme sur dh.chartes.psl.eu, servir le dossier parent : `python3 -m http.server 8000 -d ..`,
puis ouvrir <http://localhost:8000/enc-web-archive/>.


## Le bandeau

`aspirer.sh` ajoute dans chaque page archivée, juste avant `</head>`, une ligne dont le
chemin dépend de la profondeur de la page, par exemple pour `archives/theleme/index.html` :

```html
<script src="../../banner.js" charset="utf-8" defer></script>
```

`banner.js` déduit de sa propre adresse celles de `archives.json`, du logo et de la page
d'accueil.

Le texte du bandeau se modifie dans `banner.js`, sans aspirer de nouveaux sites ; le nom
du site, la date de collecte et le lien vers la Wayback Machine sont lus dans `archives.json`.
