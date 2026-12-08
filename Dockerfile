FROM node:22-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

WORKDIR /workspace

FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages packages

RUN pnpm install --frozen-lockfile

FROM deps AS build-api

COPY . .

RUN pnpm build:api \
  && pnpm --filter @jiading/api deploy --prod --legacy /out/api

FROM deps AS build-web

COPY . .

RUN pnpm build:web

FROM node:22-alpine AS api

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY --from=build-api /out/api ./
COPY --from=build-api /workspace/apps/api/dist ./dist

RUN mkdir -p /app/data && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["node", "dist/main"]

FROM node:22-alpine AS web

COPY --from=build-web /workspace/apps/web/dist /web-dist

CMD ["sh", "-c", "cp -a /web-dist/. /dist/"]
