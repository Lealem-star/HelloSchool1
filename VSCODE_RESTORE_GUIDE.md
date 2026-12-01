# Hello Technology Training Center — Local Restore Guide

This project was recovered from the deployment archive you supplied. It contains the Next.js application source, components, Prisma schema/migrations, scripts, and static public assets.

## 1. Install prerequisites
- Install Node.js 20.9 or newer (use a current supported LTS release).
- Install Git (recommended).
- Enable Corepack if available, then activate pnpm: `corepack enable`.
- The project declares `pnpm@12.3.4` in `package.json`. If Corepack cannot provide it, install that pnpm version with npm.

Check:
```bash
node -v
pnpm -v
```

## 2. Open in VS Code
1. Extract this ZIP to a normal development folder, for example `C:\Projects\hello-technology`.
2. Open VS Code.
3. Choose **File → Open Folder** and select the extracted project folder.
4. Open the integrated terminal (**Terminal → New Terminal**).

## 3. Configure environment
1. Copy `.env.example` to `.env`.
2. Edit `.env` and set a valid MySQL `DATABASE_URL`.
3. Generate fresh, private values for `ADMIN_SECRET` and `NEXTAUTH_SECRET`.
4. Add Chapa / AI keys only if you intend to use those integrations.

Never commit or share `.env`. The deployment `.env` was intentionally not copied into this recovery package because it contains secrets. Rotate any credentials that may have been exposed.

## 4. Install dependencies and generate Prisma client
```bash
pnpm install
pnpm prisma:generate
```

## 5. Restore or configure the database
- If you have a MySQL database backup, restore it to MySQL first and point `DATABASE_URL` to it.
- If you do not have a database backup, create an empty database and then run:
```bash
pnpm prisma:db-push
pnpm db:seed
```
**Warning:** `prisma:db-push` changes the database schema. Do not run it against a production database without a backup and review. Seed/sync scripts may insert or update records.

## 6. Start the development server
```bash
pnpm dev
```
Then open `http://localhost:3000`.

## 7. Production build check
```bash
pnpm build
pnpm start
```

## Recovery scope and limitations
- Included: `app/`, `components/`, `lib/`, `prisma/`, scripts, configuration, package manifest/lockfile, and public static assets.
- Excluded: `.env`, `.next/`, `.npm-cache/`, `node_modules/`, TypeScript build cache, and `public/uploads/`.
- `public/uploads/` may contain user-uploaded avatars/receipts. Preserve those from the old hosting account or a separate backup if you need them.
- The deployment archive does not itself guarantee recovery of the live MySQL data. A separate database export is needed for registrations, student accounts, inquiries, purchases, and other records.
- This archive was integrity-tested after packaging, but a full application build has not yet been run in your local environment.

## First things to verify after opening
1. Homepage and navigation.
2. Courses and library pages.
3. Admin login and dashboard.
4. Student login/profile.
5. Registration and payment flows.
6. Images and files that were stored under `public/uploads/`.
