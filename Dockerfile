# slopgelost.nl — statische site, geserveerd door nginx
FROM nginx:1.27-alpine

# eigen serverconfig in plaats van de standaard
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/slopgelost.conf

# alleen de site zelf, geen projectdocumentatie of .impeccable
COPY --chown=nginx:nginx *.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY --chown=nginx:nginx assets/ /usr/share/nginx/html/assets/

# cache busting: elke build krijgt een willekeurige ID die achter alle
# asset-URLs in de HTML komt (site.css?v=3f9a...), zodat browsers na een
# nieuwe build altijd de nieuwe versie ophalen. Fonts niet: die veranderen
# nooit en de preload moet exact gelijk zijn aan de URL in de CSS.
# Overschrijven kan met: docker build --build-arg BUILD_ID=... .
ARG BUILD_ID
RUN id="${BUILD_ID:-$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n')}" \
 && sed -i -E 's#(href|src)="(assets/[^"?]+\.(css|js|png|webp|svg|mp3))"#\1="\2?v='"$id"'"#g' /usr/share/nginx/html/*.html \
 && echo "build $id" \
 && ! grep -qE '(href|src)="assets/[^"?]+\.(css|js)"' /usr/share/nginx/html/*.html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
