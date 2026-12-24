# Worktree Hygiene

Keep the workspace tidy: clean up after every feature so the disk never fills up.

**Why:** a worktree (a second checkout of the repo in its own folder) is a full
copy of the repo plus its build output, often hundreds of MB. On 2026-12-12 one
project had left eight merged worktrees (about 730 MB each), 29 merged branches
and a stale Docker image on the dev machine, leaving 10 GB free.

## Lifecycle

1. **Start:** one worktree per sprint item or feature, next to the main checkout.
   `/autopilot` sweeps merged worktrees first, then its workflow makes one per item
   and removes it once the item is merged into the sprint branch.
2. **Merge:** after its pull request (PR) merges on GitHub, remove its worktree
   and delete its local branch. Nothing runs locally at merge time, so the next
   sweep does this: `/deploy` ends with one, and so does every `/autopilot` start.
3. **Sweep:** before you create a worktree, and whenever disk is low, run
   `~/.claude/bin/sweep-merged-worktrees.sh` (`--dry-run` only reports). It
   removes each worktree and branch that passes the checks below and skips the rest.

## Safety checks (all must pass before removing)

Run `git fetch --prune origin` first. Local `main` may be behind GitHub, so
`git branch --merged main` misses merged branches: always compare with `origin/main`.

| Check | How | Must show |
|-------|-----|-----------|
| Merged, nothing after | branch tip equals a merged PR's last commit (`gh pr list --state merged --json headRefName,headRefOid`) | equal |
| or branch in main | `git merge-base --is-ancestor <branch> origin/main`, and the branch has commits of its own | exit 0 |
| No unsaved edits | `git -C <worktree> status --porcelain` | nothing (untracked files count) |

Matching the PR's last commit matters for squash merges: GitHub deletes the remote
branch and main gets a new commit, so neither "pushed" nor "in main" can prove it.
A commit added after the PR merged breaks the match, so the branch is kept.

A branch with no commits of its own (just created, maybe from already-merged
commits) is kept: it looks merged, but a session may have just started on it.

Gitignored files do not count as edits: build output and copied `.env` files go
with the worktree. Keep anything you need elsewhere before the PR merges.

Then:

```bash
git worktree remove <path>     # never --force from a script
git branch -D <branch>         # safe: the checks proved it is merged
git worktree prune             # drops records of folders deleted by hand
```

If `status` shows edits, compare them with `git diff origin/main -- <file>`.
Remove with `--force` by hand only when that diff is empty (the edits are
already in `main`).

## Keep the workspace tidy

When a feature ends, remove everything it created, not only the worktree:

- its worktree and local branch (the sweep does this once the PR merges)
- Docker images built only for it (say, an experiment image for another CPU type)
- scratch branches, temp folders and build output left outside the worktree

Read the Docker report the sweep prints. Remove what your project created and no
longer needs. Leave anything you cannot trace to your project.

## Never

- Remove a worktree or branch you did not check. Another session may be using it
  (a branch that appeared since you last looked is a sign).
- Edit files in a checkout whose branch another session is working on. Make your
  own worktree instead.
- Delete unmerged branches. They may hold the only copy of some work.
- Run `docker system prune` or `docker builder prune` without a filter. Other
  projects on the same machine share Docker.

## Scratch branches

Test branches that merge several open PRs together (`test/*`) are throwaway.
Delete them with their worktree once every PR in them has merged.

## Docker

The sweep only reports Docker use: images no container uses that are older than
7 days, plus the command for full disk totals (`docker system df`, slow). It
deletes nothing, because nothing proves which project owns an image.

- Your project owns only the images its own files name (`docker-compose.yml`,
  build scripts) and images you built for its branches.
- Remove an image with `docker image rm <name>` once its branch is merged or dropped.
- Clear old build cache only with an age filter:
  `docker builder prune --filter until=168h`.

## Autopilot

Autopilot merges feature worktrees into a local sprint branch, not `origin/main`,
so it removes them itself after each merge (the `autopilot` Workflow script)
using the same rules: only merged features, clean worktree, `git branch -d`
(refuses unmerged branches). Blocked features keep their worktree for a human.
