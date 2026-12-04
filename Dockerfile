# slopgelost.nl — statische site, geserveerd door nginx
FROM nginx:1.27-alpine

# eigen serverconfig in plaats van de standaard
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/slopgelost.conf

# alleen de site zelf, geen projectdocumentatie of .impeccable
COPY --chown=nginx:nginx *.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY --chown=nginx:nginx assets/ /usr/share/nginx/html/assets/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
