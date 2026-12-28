# Image API produksi.
# Playwright HARUS cocok dengan apps/api/package.json (1.46.0) agar Chromium tersedia.
FROM mcr.microsoft.com/playwright:v1.46.0-jammy

WORKDIR /app

# Manifest semua workspace yang dibutuhkan API (shared, templates) dulu untuk cache layer.
COPY package.json package.json
COPY package-lock.json package-lock.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/templates/package.json packages/templates/package.json
COPY apps/api/package.json apps/api/package.json
RUN npm install --workspace @skuy-cv/api --include-workspace-root --no-audit --no-fund

# Source + Prisma client.
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY packages/templates packages/templates
COPY apps/api apps/api
RUN cd apps/api && npx prisma generate --schema prisma/schema.postgres.prisma

ENV NODE_ENV=production
ENV STORAGE_DIR=/data/storage
RUN mkdir -p /data/storage && chmod 700 /data/storage

EXPOSE 4000
USER pwuser
CMD ["npm", "run", "start", "-w", "apps/api"]
