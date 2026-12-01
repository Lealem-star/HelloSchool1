# Recovery package

This archive was reconstructed from the uploaded deployment ZIP.

## Included
- Application source (`app/`, `components/`, `lib/`)
- Prisma schema, migrations, and seed data
- Package manifest and lockfile
- Public static assets and application configuration

## Intentionally excluded
- `.env` (contains deployment secrets; create a new one securely)
- `.next/`, `.npm-cache/`, `node_modules/`, and build caches (regenerate locally)
- `public/uploads/` (runtime-uploaded user files; preserve separately from the original deployment backup if needed)

## Restore
1. Install Node.js compatible with the project and pnpm.
2. Run `pnpm install`.
3. Create `.env` with the required environment variables.
4. Run `pnpm prisma:generate`.
5. Configure and restore the MySQL database before running the app.
6. Run `pnpm dev` for development or `pnpm build` then `pnpm start` for production.

## Environment variable names found in the original deployment
- `ADMIN_SECRET`\n- `CHAPA_PUBLIC_KEY`\n- `CHAPA_SECRET_KEY`\n- `DATABASE_URL`\n- `GEMINI_API_KEY`\n- `NEXT_PUBLIC_CHAPA_PUBLIC_KEY`\n- `NODE_ENV`\n
Do not reuse leaked credentials. Rotate database passwords, API keys, and session secrets if the original deployment archive was shared or exposed.
