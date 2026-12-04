#!/bin/sh
# Bouwt de site naar dist/ zodat elke host (Cloudflare of de nginx-image) hetzelfde serveert.
# In de bron linken pagina's naar cases.html en assets/..., zodat je ze lokaal gewoon kunt
# openen. Hier wordt dat:
#   - cases.html -> /cases en index.html -> /   (mooie URLs)
#   - assets/... -> /assets/...                 (werkt ook op de 404-pagina, op elk pad)
#   - ?v=<build-id> achter css/js/afbeeldingen/audio, zodat een nieuwe build nooit uit
#     een oude cache komt. Fonts niet: de preload moet exact gelijk zijn aan de URL in de CSS.
# POSIX sh + sed -E, zodat het zowel in de Cloudflare-build als in busybox (alpine) draait.
set -eu

out="${1:-dist}"

# build-id: de commit als die er is (Cloudflare zet die), anders willekeurig
id="${BUILD_ID:-${WORKERS_CI_COMMIT_SHA:-${CF_PAGES_COMMIT_SHA:-}}}"
if [ -z "$id" ]; then
  id="$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n')"
fi
id="$(printf '%s' "$id" | cut -c1-12)"

rm -rf "$out"
mkdir -p "$out"
cp ./*.html robots.txt sitemap.xml favicon.ico _headers _redirects "$out"/
cp -R assets "$out"/assets

# 404: de voorkant, maar niet indexeren
sed 's#<meta name="robots" content="[^"]*">#<meta name="robots" content="noindex">#' index.html > "$out/404.html"

sed -i -E \
  -e 's#href="index\.html(\#[^"]*)?"#href="/\1"#g' \
  -e 's#href="([a-z0-9-]+)\.html(\#[^"]*)?"#href="/\1\2"#g' \
  -e 's#(href|src)="assets/#\1="/assets/#g' \
  -e 's#(href|src)="(/assets/[^"?]+\.(css|js|png|webp|svg|mp3))"#\1="\2?v='"$id"'"#g' \
  "$out"/*.html

# controle: geen .html-links en geen relatieve asset-paden meer over
if grep -qE 'href="[a-z0-9-]+\.html|(href|src)="assets/' "$out"/*.html; then
  echo "build.sh: er staan nog onbewerkte links in de HTML" >&2
  exit 1
fi

echo "build $id -> $out/"
