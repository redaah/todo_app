# Context Exclusion Guidelines

Agents MUST NOT read or glob these paths when exploring the codebase. They waste
tokens and tell nothing about how the code works.

Keep this list true for this repo.

## Binary / Media Files (never load)
- `**/*.png`, `**/*.jpg`, `**/*.jpeg`, `**/*.gif`, `**/*.webp`, `**/*.svg` (icons)
- `**/*.mp4`, `**/*.webm`, `**/*.pdf`
- `**/*.zip`, `**/*.tar.gz`

## Generated / Cache Folders (never traverse)
- `**/node_modules/`
- `dist/`, `coverage/`
- `test-results/`, `playwright-report/`, `playwright/.cache/`
- `**/*.js.map`

## Data Files (read the schema or the code instead)
- `**/*.log`
- Exported board backups (`lanes-export-*.json`) — read `src/services/database/` instead

## Lock Files (read the package manifest instead)
- `package-lock.json`

## IDE / OS Files
- `**/.vscode/`, `**/.idea/`, `**/.DS_Store`, `**/*.swp`

## How to Load Large Data Correctly

❌ Glob every image or data file to "see what's there".
✅ Read the code or schema that produces or describes it, or query the running app.
