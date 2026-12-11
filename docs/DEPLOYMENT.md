# Deployment Guide

The app is hosted on **AWS Amplify (Gen 3)**: the Express API and the static Next.js export are served from a single domain (`/api` goes to the API, everything else to the static site).

## How it deploys

- **Source of truth:** GitHub (`main`). The repository is connected to Amplify, so every push to `main` builds and deploys to `production`; other branches deploy to `preview`.
- **Build settings** live in [`amplify.jsonc`](../amplify.jsonc) (`deploy.install`, `deploy.build`, `deploy.output_directory`) and take precedence over the build settings stored in the Amplify app itself.
- **Per-page routes** are declared in `amplify.jsonc` (`routes`), because the web app is a static export.
- **CI:** GitHub Actions (`.github/workflows/ci.yml`) and a mirrored GitLab pipeline (`.gitlab-ci.yml`) run type-check, lint, build and tests. Deploys are not triggered from GitLab.

## Configuration

Environment variables and secrets are set per Amplify environment (not committed):

```bash
aws amplifygen3 var set NAME VALUE --env production
aws amplifygen3 var set NAME --secret --env production   # for secrets
```

See `packages/api/.env.example` for the variables the API expects.

## Manual deploy (optional)

```bash
npm run build
aws amplifygen3 deploy -e production
```

## Connecting the repository (first time)

```bash
aws amplifygen3 app edit --git https://github.com/<owner>/<repo> --git-branch main
```

This requires installing the *AWS Amplify Gen 3* GitHub App on the account that owns the repository. That step is done in the browser, through the link the CLI prints; it cannot be completed from the command line.

## Rollback

Redeploy a previous deployment from the Amplify console or with `aws amplifygen3 deployment promote`. Database changes are not rolled back by a web rollback.
