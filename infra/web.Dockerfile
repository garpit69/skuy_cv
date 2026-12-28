# Build web (Next.js standalone) lalu jalankan dengan runtime minimal.
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/templates/package.json packages/templates/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm install --workspace @skuy-cv/web --include-workspace-root --no-audit --no-fund

COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY packages/templates packages/templates
COPY packages/ui packages/ui
COPY apps/web apps/web

ARG NEXT_PUBLIC_API_URL=https://api.skuycv.id/api/v1
ARG NEXT_PUBLIC_WS_URL=https://api.skuycv.id
ARG NEXT_PUBLIC_SITE_URL=https://skuycv.id
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w apps/web

FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S nextjs && adduser -S nextjs -G nextjs
COPY --from=build --chown=nextjs:nextjs /app/apps/web/.next/standalone ./
USER nextjs
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
