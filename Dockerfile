FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

FROM node:22-alpine AS builder
WORKDIR /build
ENV NEXT_TELEMETRY_DISABLED 1
COPY . .
COPY --from=deps /deps/node_modules ./node_modules
# next.config.js sets output: 'export', so this writes static files to out/
RUN yarn build

# Static files only: no Node server at runtime.
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /build/out /usr/share/nginx/html

EXPOSE 3000
