# oriz-civic

The ORIZ civic section includes a government scheme finder at `/civic/schemes/`
and its public source data at `/civic/schemes.json`. Filters run in the browser;
unknown eligibility limits stay explicit. Confirm current details on the cited official sites.

## Local development

Use Node 24 or later and the existing dependencies in `site/`:

```bash
cd site
pnpm run dev
pnpm run build
node --test test/shell.test.mjs
```

The shell tests read the fresh `site/out/` build. The family serves this output
under `/civic/`; the standalone development routes start at `/` and `/schemes/`.
See [repository knowledge](okf/index.md) for ownership and family navigation.
