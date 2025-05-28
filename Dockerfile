# -----------------------------------------------------------------------------
# Étape de build
# -----------------------------------------------------------------------------
FROM dh-iutl.univ-artois.fr/node:20-alpine AS builder

# Variables d’environnement pour une build reproductible
ARG NG_CLI_ANALYTICS=false
ENV CI=true \
    NG_CLI_ANALYTICS=$NG_CLI_ANALYTICS

# Répertoire de travail
WORKDIR /usr/src/app

# Copier les fichiers de dépendances et installer
COPY package.json package-lock.json ./
RUN npm ci --silent

# Copier tout le code et builder en production
COPY . .
RUN npx ng build --configuration production --output-path=dist

# -----------------------------------------------------------------------------
# Étape de runtime
# -----------------------------------------------------------------------------
FROM nginx:1.25-alpine AS runtime

# Supprimer la configuration par défaut
RUN rm /etc/nginx/conf.d/default.conf

# Copier notre configuration Nginx
COPY nginx.conf /etc/nginx/conf.d/

# Copier les fichiers compilés depuis le builder
COPY --from=builder /usr/src/app/dist /usr/share/nginx/html

# Définir un healthcheck simple
HEALTHCHECK --interval=30s --timeout=5s \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# Exposer le port HTTP
EXPOSE 80

# Commande de démarrage de Nginx
CMD ["nginx", "-g", "daemon off;"]
