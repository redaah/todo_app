# public/

Static files Vite copies as-is to the site root (dev server and `dist/`).

## Files
- `health.json` — `{"status":"ok"}`; the dev health check (`/health.json`) used by the
  compose healthcheck, `init.sh` and `tests/health.spec.ts`
- `CNAME` — custom domain for GitHub Pages (todo.vaqcorp.com)

## Notes for agents
- Everything here is published, including this file. Put nothing private here.
