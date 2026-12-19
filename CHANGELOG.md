# Changelog

All notable changes to Fasal Doctor are documented in this file.

## [Unreleased]

### Security
- Replaced `.env.example` sample prefixes with pure `YOUR_..._HERE` placeholders and documented each variable.
- Expanded `.gitignore` for `.env*` (`!.env.example`), `.turbo`, `*.log`, `*.pem`, `supabase/.temp`, and OS/editor files.
- Added `.gitleaks.toml`, `.githooks/pre-commit`, and a Gitleaks step in GitHub Actions CI.
- Added migration `supabase/migrations/20261120000003_rls_and_storage_hardening.sql` to pin `search_path`, restrict guest diagnosis/feedback reads, allow owner deletes on `assistant_messages`, and make `crop-scans` storage private with per-user path policies.
- Hardened `/api/diagnose`, `/api/assistant`, `/api/mandi`, `/api/weather`, and `/api/health` with rate limiting, body-size limits, Zod validation, server-side auth lookup (removed trusted `x-user-id` header), and safe error responses.
- Enhanced `src/lib/logger.ts` to redact PII (emails, phones), prompts, base64 images, and inline key/JWT patterns.
- Added Content-Security-Policy headers in `next.config.mjs` and excluded authenticated routes and external APIs from `public/sw.js`.
- Added prompt-injection delimiters and native `systemInstruction` framing in Gemini services; removed raw error-body logging.
- Added open-redirect protection to `/auth/callback`.

### Changed
- Removed unused `@google/generative-ai` dependency (services use direct Gemini REST `fetch`).
- Redesigned landing page (`/`) with a dark liquid-glass hero, Inter + Instrument Serif typography, parallax diagnostic preview, and scroll-driven word reveal while keeping clinical inner routes accessible and readable.
- Made sample/demo diagnosis and benchmark mandi fallback notices unmistakably visible in UI and API responses.
- Rewrote `README.md` and added `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/` templates, CI workflow, and `docs/MIGRATIONS.md`.
- Removed outdated phase/deployment report markdown files from `docs/`.
