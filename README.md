# GAYA Foods — Global website

הגרסה המשופרת של אתר גאיה: עברית ואנגלית, ארבע קטגוריות מוצרים, אריזות מקוריות ועיצוב מותאם למחשב ולנייד.

- Live website: https://gaya-foods-global.vercel.app
- GitHub branch: `gaya-foods-global`
- Current website source: `dist/`
- Earlier website: preserved on `main` and in the legacy root files.

## Local development

Requires a current Node.js version compatible with Vite 6.

```sh
npm ci
npm run dev
```

## Validation

```sh
npm run build
npm test
```

The build validates the authored static website; it does not regenerate or empty `dist/`.

## Vercel

Project: `gaya-foods-global`, team: `ohadbenamis-projects`.
The checked-in `vercel.json` uses `dist` as the output directory. The current production deployment was uploaded directly. Automatic GitHub-to-Vercel deployments have not been configured.

## Source snapshot

The website files match Sites source revision `d76ca3049df2e16c071fcdb9219c720b6a887aa3`, published to Vercel on 2026-09-05. Asset provenance is documented in `docs/design-notes.md`. Existing legacy files are retained for reference; edit `dist/` for the current website.
