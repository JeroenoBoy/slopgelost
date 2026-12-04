# slopgelost.nl — statische site, geserveerd door nginx.
# (De site draait ook volledig op Cloudflare, zie wrangler.jsonc; beide gebruiken build.sh.)

# 1. bouwen: mooie links, absolute asset-paden en een willekeurige cache-ID (zie build.sh)
FROM alpine:3.20 AS build
WORKDIR /src
COPY *.html robots.txt sitemap.xml favicon.ico _headers _redirects build.sh ./
COPY assets/ assets/
# vaste ID kan met: docker build --build-arg BUILD_ID=... .
ARG BUILD_ID
RUN BUILD_ID="${BUILD_ID:-}" sh build.sh /out

# 2. serveren
FROM nginx:1.27-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/slopgelost.conf
# _headers en _redirects zijn alleen voor Cloudflare; nginx.conf doet hier hetzelfde
COPY --from=build --chown=nginx:nginx /out/ /usr/share/nginx/html/
RUN rm -f /usr/share/nginx/html/_headers /usr/share/nginx/html/_redirects

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
