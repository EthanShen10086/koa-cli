# koa-cli

Koa service template with environment-based configuration.

## Setup

1. Copy the example environment file and fill in real values locally:

```bash
cp .env.example .env
```

2. Install dependencies and start the service:

```bash
pnpm install
pnpm dev
```

Production uses process environment variables, or an untracked `.env.prod` / `.env.production` file.

## Health check

`GET /healthz` returns `{ "status": "ok" }`.

## Security notes

- Do not commit `.env`, `.env.*`, or key files.
- Set `APP_SECRET` in production.
- Provide JWT keys through `JWT_PRIVATE_KEY` / `JWT_PUBLIC_KEY` or files under `config/keys/`.
- Rotate any credential that was previously committed to git history.
