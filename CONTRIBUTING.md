# Contributing to Fasal Doctor

Thank you for helping improve agricultural tools for Indian farmers.

## Local Development

1. Copy `.env.example` to `.env.local` and configure placeholders or your own test keys.
2. Enable the secret-scanning pre-commit hook: `git config core.hooksPath .githooks`.
3. Install dependencies: `npm install`.
4. Run the dev server: `npm run dev`.

## Agricultural Safety Rules

- Never invent pesticide dosages, spray intervals, or harvest waiting periods.
- Ground treatment changes in official sources (BCKV, ICAR, CIBRC, Govt. of West Bengal Dept. of Agriculture).
- Preserve all safety disclaimers and low-confidence warnings across Bengali (`bn`), Hindi (`hi`), and English (`en`).
- Clearly label any fallback, sample, or benchmark data so farmers never confuse it with live results.

## Checks Before Submitting a PR

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```
