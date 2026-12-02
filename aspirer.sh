#!/usr/bin/env bash
# Crawl un site web et prépare sa copie consultable dans public/archives/<id>/.
#
# Usage : ./aspirer.sh <id> <url> [options wget supplémentaires]
#   ./aspirer.sh theleme http://theleme.enc.sorbonne.fr/
#   ./aspirer.sh imprimeurs http://elec.enc.sorbonne.fr/imprimeurs/ --reject-regex '(order|sort)='
#
# Produit :
#   public/archives/<id>/          copie navigable, avec le bandeau d'archive
#   collecte/<id>-<date>.warc.gz   pages telles que reçues (format WARC, sans bandeau)
#   collecte/<id>-<date>.log       journal de wget (à suivre avec tail -f)

set -euo pipefail

usage="Usage : ./aspirer.sh <id> <url> [options wget supplémentaires]"
id=${1:?$usage}
url=${2:?$usage}
shift 2

cd "$(dirname "$0")"

if [[ ! $id =~ ^[a-z0-9-]+$ ]]; then
  echo "L'identifiant doit être en minuscules, chiffres et tirets (ex. : theleme)." >&2
  exit 1
fi
command -v wget >/dev/null || { echo "wget est introuvable." >&2; exit 1; }

dest=public/archives/$id
if [[ -d $dest && -n $(ls -A "$dest") ]]; then
  echo "$dest existe déjà et n'est pas vide : supprimez-le ou choisissez un autre identifiant." >&2
  exit 1
fi

date=$(date +%F)
mkdir -p "$dest" collecte

# Nombre de dossiers dans le chemin de l'URL : ils sont retirés pour que le site
# commence directement dans public/archives/<id>/ (ex. /imprimeurs/ -> 1).
rest=${url#*://}
path=
[[ $rest == */* ]] && path=${rest#*/}
path=${path%%\?*}
dirs=${path%/*}
[[ $dirs == "$path" ]] && dirs=
cut=0
[[ -n $dirs ]] && cut=$(awk -F/ '{print NF}' <<<"$dirs")

echo "Aspiration de $url dans $dest"
echo "Suivi : tail -f collecte/$id-$date.log   (ne pas interrompre : les liens sont convertis à la fin)"

status=0
wget \
  --mirror \
  --convert-links \
  --adjust-extension \
  --page-requisites \
  --no-parent \
  --wait=1 \
  --no-host-directories \
  --cut-dirs="$cut" \
  --directory-prefix="$dest" \
  --warc-file="collecte/$id-$date" \
  --output-file="collecte/$id-$date.log" \
  "$@" "$url" || status=$?

# wget renvoie 8 dès qu'une page répond en erreur (404…), ce qui est courant.
if [[ $status -ne 0 ]]; then
  echo "wget s'est terminé avec le code $status : vérifiez la fin de collecte/$id-$date.log." >&2
fi

# Bandeau : une ligne <script> ajoutée avant </head> (ou après <body> à défaut).
# Rien n'est ajouté si elle est déjà présente.
find "$dest" -type f -name '*.html' -print0 |
  TAG='<script src="/banner.js" charset="utf-8" defer></script>' \
  xargs -0 -r perl -0777 -pi -e '
    next if m{src="/banner\.js"};
    s{</head>}{$ENV{TAG}</head>}i or s{(<body\b[^>]*>)}{$1$ENV{TAG}}i;'

pages=$(find "$dest" -type f -name '*.html' | wc -l)
avec=$(grep -rl --include='*.html' 'src="/banner.js"' "$dest" | wc -l || true)

cat <<EOF

Terminé : $dest ($(du -sh "$dest" | cut -f1), $pages pages HTML, dont $avec avec le bandeau).

Ajoutez ou mettez à jour l'entrée correspondante dans public/archives.json :

  {
    "id": "$id",
    "title": "…",
    "subtitle": "…",
    "description": "…",
    "url": "$url",
    "archived": "$date",
    "wayback": null,
    "image": null
  }
EOF
