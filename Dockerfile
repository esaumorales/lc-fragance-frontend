# Imagen de produccion del frontend. Next en modo standalone: la imagen final
# lleva solo el servidor y los archivos que el build rastreo.

FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* se incrusta en el bundle del navegador al compilar: si no
# llega aca, en produccion el socket apunta a localhost.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
# El rewrite de /api se hornea en el build: sin esto saldria a internet y volveria al VPS.
ARG BACKEND_INTERNAL_URL
ENV BACKEND_INTERNAL_URL=$BACKEND_INTERNAL_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# next.config.ts tambien se evalua al arrancar y necesita el dominio publico.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ARG BACKEND_INTERNAL_URL
ENV BACKEND_INTERNAL_URL=$BACKEND_INTERNAL_URL
# Sin esto Next escucha solo en localhost y Traefik no lo alcanza.
ENV HOSTNAME=0.0.0.0
RUN addgroup -S lc && adduser -S lc -G lc

# public y .next/static quedan fuera del standalone: van aparte.
COPY --from=build --chown=lc:lc /app/.next/standalone ./
COPY --from=build --chown=lc:lc /app/.next/static ./.next/static
COPY --from=build --chown=lc:lc /app/public ./public

USER lc
EXPOSE 3000

CMD ["node", "server.js"]
