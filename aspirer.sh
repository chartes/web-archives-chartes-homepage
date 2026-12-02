#!/usr/bin/env bash
# Crawl un site web et prépare sa copie consultable dans archives/<id>/.
#
# Usage : ./aspirer.sh <id> <url> [options wget supplémentaires]
#   ./aspirer.sh theleme http://theleme.enc.sorbonne.fr/
#   ./aspirer.sh imprimeurs http://elec.enc.sorbonne.fr/imprimeurs/ --reject-regex '(order|sort)='
#
# Produit :
#   archives/<id>/                 copie navigable, avec le bandeau d'archive
#   collecte/<id>-<date>.warc.gz   pages telles que reçues (format WARC, sans bandeau)
#   collecte/<id>-<date>.log       journal de wget (à suivre avec tail -f)
#
# Tous les liens de la copie sont relatifs : le site fonctionne à la racine d'un
# domaine comme dans un sous-dossier (ex. https://dh.chartes.psl.eu/archives-web/).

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

dest=archives/$id
if [[ -d $dest && -n $(ls -A "$dest") ]]; then
  echo "$dest existe déjà et n'est pas vide : supprimez-le ou choisissez un autre identifiant." >&2
  exit 1
fi

date=$(date +%F)
mkdir -p "$dest" collecte

# Nombre de dossiers dans le chemin de l'URL : ils sont retirés pour que le site
# commence directement dans archives/<id>/ (ex. /imprimeurs/ -> 1).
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

# --trust-server-names : une page redirigée (ex. /dossiers -> /dossiers/) est enregistrée
# sous son adresse finale (dossiers/index.html), pour que ses liens relatifs restent justes.
status=0
wget \
  --mirror \
  --convert-links \
  --adjust-extension \
  --page-requisites \
  --no-parent \
  --trust-server-names \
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

# Menus déroulants (<option value="…"> utilisés pour naviguer en JavaScript) : wget ne
# convertit pas ces adresses. Celles qui visent une page enregistrée avec « .html » en
# plus sont réécrites vers ce fichier (« ? » devient %3F, comme dans les liens convertis).
find "$dest" -type f -name '*.html' -print0 |
  xargs -0 -r perl -0777 -pi -e '
    my ($dir) = $ARGV =~ m{^(.*)/};
    s{(<option\b[^>]*?\bvalue=")([^"]+)(")}{
      my ($before, $value, $after) = ($1, $2, $3);
      ($value !~ m{^(?:[a-z][a-z0-9+.-]*:|/|#)}i && !-f "$dir/$value" && -f "$dir/$value.html")
        ? $before . ($value =~ s{\?}{%3F}gr) . ".html" . $after
        : $before . $value . $after
    }gie;'

# Bandeau : une ligne <script> ajoutée avant </head> (ou après <body> à défaut), avec un
# chemin relatif vers banner.js (« ../ » autant de fois que la page est profonde).
# Une ligne déjà présente est remplacée.
find "$dest" -type f -name '*.html' -print0 |
  xargs -0 -r perl -0777 -pi -e '
    my $tag = q{<script src="} . ("../" x ($ARGV =~ tr{/}{})) . q{banner.js" charset="utf-8" defer></script>};
    s{<script src="[./]*banner\.js" charset="utf-8" defer></script>}{}g;
    s{</head>}{$tag</head>}i or s{(<body\b[^>]*>)}{$1$tag}i;'

pages=$(find "$dest" -type f -name '*.html' | wc -l)
avec=$(grep -rlE --include='*.html' 'src="(\.\./)+banner\.js"' "$dest" | wc -l || true)

cat <<EOF

Terminé : $dest ($(du -sh "$dest" | cut -f1), $pages pages HTML, dont $avec avec le bandeau).

Ajoutez ou mettez à jour l'entrée correspondante dans archives.json :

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
