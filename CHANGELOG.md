# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Project cockpit (`.planning/state.html`) is now light macOS-style by default, using the same tokens as the Operator Wall:
  `#F5F5F7` canvas, white cards, hairline borders, one `#0071E3` accent, grouped task lists, segmented filters,
  translucent sticky toolbar and sidebar. The dark graphite theme is gone. Mermaid diagrams, context and stats
  panels no longer hard-code dark colours. Mobile: the build stamp no longer pushes the page wider than the screen.

### Added
- Show audit retest results separately by finding, environment, view, build and execution time.
- Project cockpits can show a private Feedby Audit Inbox handoff with view links, instructions and timestamped acceptance evidence.
- Operator Wall theme toggle: segmented control "Jasny | Ciemny" in a translucent sticky top bar (backdrop blur 20 px),
  choice kept in localStorage (light default), soft graphite dark theme via CSS custom properties (`wall_theme.js`).
  Every project tile and machine row gets one deterministic plain-Polish insight sentence built from the numbers
  (`wall_insights.js`); the wall data adds `oldest_review` per project and `oldest_review` / `running_by_node` for machines.
- Operator Wall charters: `POST /api/mc/charters/update` (answers to charter questions, type/goal/success/cadence, audience
  incl. hand-added people; Origin + CSRF guard, enum/length/regex validation, atomic write, `draft_original` kept on first
  edit, status unchanged). Overlay gets per-question textareas, editable fields, "Dodaj osobę", Zapisz / Zatwierdź with
  inline results, unanswered-question counts and sorting; wall refresh no longer wipes typed input.
- Operator Wall: `GET /wall` (1920x1080 second-screen page, no scroll, 60 s refresh), `GET /api/mc/wall` JSON
  contract and `POST /api/mc/charters/approve` (charter review overlay, batch validation, atomic writes, Origin + CSRF
  guard). Aggregates code-dispatch sessions, cron failures, autocheck flows, blocked kanban cards, worker nodes and
  project charters; every source fails open to "brak danych". See `docs/OPERATOR_WALL.md`.
- Operator Wall round 1: "Teraz:" next-action line under the verdict, Feedby decisions ranked below review, up to 7
  "Wymaga mnie" rows, projects sharing a git remote collapse into one tile, charter lookup by normalised slug
  (`_uni-pro-works` finds `uni-pro-works.json`), Polish labels, 15 px minimum metadata font, 17 px body, AA contrast,
  2-line project goals.
- **Behavior contracts in sota-starter + cockpit**: `jit init` writes a fully commented `.planning/contracts.yaml`
  ("when X -> Y" on real data, engine `autocheck_flow contracts`); new cockpit card "Kontrakty zachowania"
  (`cockpit/contracts.js`) lists violations first with record ids, "NIE ZMIERZONO" without `contracts.json`,
  STALE after 2 h.
- **sota-starter Autocheck step in `jit init` (`src/context/autocheck_scaffold.py`)**: creates
  `.planning/autocheck/README.md` (probe contract for `autocheck-flow`), reports the probe count, and never writes
  `.planning/autocheck.json` itself, so a status only exists after a real probe run.
- Cockpit "Autocheck Flow" card: "NIE ZMIERZONO" with next-step command when no measurement exists; measurement time,
  probe count and a STALE marker for results older than 2 h (cron runs every 30 min).
- `.planning/autocheck/observatory_health.hurl` and `mission_control_hub.hurl`: real probes of `:8765/health`,
  `:8767/hub` and `:8767/api/hub/projects` for this repo.

- **Autocheck Inter-Node Flow in Project Cockpits, JIT Hub & Mission Control (`cockpit/collect.js`, `cockpit/render_overview.js`, `src/hub/overview.py`)**:
  - `collectAutocheck` reads `.planning/autocheck.json` and exposes `autocheck` (rendered as "Autocheck Flow" card in `.planning/state.html` Overview) and `checks` (rendered in Mission Control `MC.checksBlock`).
  - Project Hub (`/hub`, `/api/hub/projects`) displays live `FLOW: OK/DEGRADED/BROKEN` badge per project.
- `jit feedby inventory|provision|verify`: Feedby as a project default. Creates the Feedby project,
  mints a widget key in Feedby's own format (only the sha256 hash goes to Feedby), injects an idempotent
  marker block into the repo's mount files (html/astro/jsx) and commits only those files.
  `verify` checks the key without writing to Feedby and checks whether the live page serves the widget.
- Project Hub page now carries the Feedby widget (project `jit-context`).

### Changed
- Operator Wall restyled to the light macOS style (canvas #F5F5F7, white cards, system blue, status dots, grouped lists,
  calmer 3-column project cards); `mission.css` is no longer loaded by the wall.

### Fixed
- Cockpit edge p95 always showed "-": the renderer read `p95`/`p95_ms`, the engine writes `p95_seconds`.
- **Mission Control `cockpit/export.js` under launchd (`cockpit/export.js`, `src/health/mission_project.py`)**: Guard `tracked.length` when `git.tracked` is absent and include `/opt/homebrew/bin` in `node` subprocess PATH so `/api/mc/project` succeeds under launchd.
- Turn audit now flags JIT hook latency only above 10 seconds, up from 600 ms. This is an
  alert threshold, not a runtime timeout; capsule delivery and L2 network timeouts are unchanged.
- OpenCode 2.x: `jit install` copied the V1 bundle (`dist/index.js`), which OpenCode 2.x rejects with
  "Plugin must export a default definition with an id and an effect or setup function", so the plugin
  never loaded (27 load failures in the Mac mini log). The installer now reads `opencode --version` and
  ships `dist/v2.js` for 2.x, `dist/index.js` for 1.x.
- Hub actions (Audyt 360, security, market, monetisation) failed under launchd with
  `[Errno 2] No such file or directory: 'claude'`: the agent binary is now resolved from PATH plus
  `~/.local/bin`, `~/.claude/local`, Homebrew and `/usr/local/bin`.
- Hub actions: Claude Code 2.1.x prints an event list for `--output-format json`; the report is now
  read from the last `result` event instead of failing with "nie obiekt wyniku".
- Security: OpenCode integration pinned `toml` ^5.0.1 and `zod` ^4.6.6 via `overrides` (transitive through
  `@opencode-ai/plugin` 1.18/1.19, which still pins zod 4.1.8 and effect -> toml 4.3.0). Clears
  GHSA-4qx8-w7c3-pj3p, GHSA-9j65-hcg3-gc64, GHSA-9qmh-m7c6-f92p, GHSA-h895-cgqg-jf52 (toml, CVSS 7.5-8.8)
  and GHSA-mrhx-c7xc-m3w5 (zod, CVSS 8.2). `osv-scanner` on `integrations/opencode` is clean; typecheck, tests, build pass.
- CI: Feedby provision test sets a repo-local git identity (runners have none), hub render test pins
  `node --test --test-reporter=tap` so the `# fail 0` assertion does not depend on Node's default reporter.
- `jit feedby` snippet: a `</body>` sharing its line with `</script>` (minified Astro output) got the
  block inserted inside the preceding script, so the widget never booted. The block now goes right
  before `</body>` in that case and `strip()` restores the original bytes exactly.

## [0.6.1] - 2026-11-06

### Fixed
- Hub freshness signature now covers the planning files of every linked worktree, not only the main tree. An uncommitted `STATE.md` edit inside a worktree changes the digest and triggers a cockpit rebuild even when HEAD does not. `src/hub/signature.py`, covered by `test_uncommitted_state_in_worktree_triggers_rebuild`.
- The hub actions test no longer asserts the stored run status in the same instant `submit()` returns. A worker can move the run from `queued` to `running` before that read, so the check now asserts the snapshot `submit()` returns and that the stored run exists. `src/tests/test_hub_actions.py`.
- The compiler latency gate is 50 ms instead of 5 ms. The cascade does real file reads, and a loaded machine misses 5 ms without any regression; a real slowdown is seconds, which the gate still catches. `src/tests/test_performance.py`.
- The project chat prompt now states the live git branch and HEAD, and tells the model to treat any other branch named in the sources as history. Before this the prompt had no branch at all, so the model guessed one from stale planning files and reported it as current. `src/hub/chat_prompt.py`, covered by `test_prompt_states_the_live_branch_not_the_one_in_the_files`.

### Changed
- `.planning/state.html` is no longer tracked. `.gitignore` already ignored `state.html`, but the file stayed in the index, so the hub refresher treated the cockpit as hand-edited and skipped it. Removing it lets the refresher rebuild it.

## [0.6.0] - 2026-11-04

### Added
- `scripts/hub_e2e.sh`: end-to-end Project Hub check against a tmp HOME and a tmp git project (no network, no
  model calls): `jit init`, `jit hub scan`, `jit hub refresh --once`, a STATE.md edit committed in a worktree,
  a second refresh that must change the hub version, then the Mission Control server on a free port and curl of
  `/api/hub/projects`, `/hub/<slug>` (CSRF meta present) and `/api/hub/version` (matches the last build).
  `src/tests/test_hub_e2e_script.py` runs it in the pytest suite.
- Docs: README "Project Hub" section, Project Hub routes in `docs/MISSION_CONTROL.md` (cockpit generator path
  now the vendored `cockpit/`), Project Hub status in `.planning/STATE.md`, `.planning/ARCHITECTURE.mmd`
  redrawn with the `hub/` package, `cockpit/`, the hub routes and the refresher agent.
- Hub actions UI in the cockpit "Akcje" tab: when served at `/hub/<slug>` (the hub injects `jit-hub-actions`,
  `jit-hub-runs`, `jit-hub-report` meta tags) it shows the four actions (Audyt 360, Audyt bezpieczeństwa,
  Badanie rynku, Monetyzacja) behind a confirm dialog that says a model runs and may cost tokens, a runs list
  polled every 3 s while a run is active (30 s idle, backoff on errors, errors shown with the URL) and a report
  viewer. Reports render through a DOM-only safe markdown helper (`cockpit/safe_markdown.js`: text nodes only,
  http(s) links only, emoji stripped). New `GET /api/hub/report?run=` returns a run's report markdown, reading
  only files under the hub reports dir of the run's project (403 outside, 404 unknown run or no report).
  A `file://` cockpit links to the hub instead.
- Hub action runs backend: `POST /api/hub/actions {slug, action}` (audit360, security, market, monetization)
  queues a headless read-only agent (`claude -p`, or `$JIT_HUB_AGENT_CMD`) in the project directory with the
  prompt template `src/hub/actions/<action>.md` on stdin, `--output-format json`, only Read/Grep/Glob/WebSearch/
  WebFetch and `git log`/`git status`/`ls` (restricted mode, `dontAsk`), 30 min timeout that kills the process
  group, at most 2 concurrent runs (FIFO queue) and one active run per project and action (409). Run state in
  `<hub dir>/runs/<id>.json`; the emoji-stripped report goes to `<hub dir>/reports/<slug>/<date>-<action>.md`
  and is copied to the vault `projects/<slug>/reports/`. `GET /api/hub/runs?slug=` lists runs, marking runs
  orphaned by a dead server process as interrupted.
- Hub chat UI in the cockpit "Czat projektu" tab: when served at `/hub/<slug>` (the hub now injects
  `jit-hub-chat` + `jit-hub-slug` meta tags next to the CSRF token) it loads the history from the hub, sends
  recent turns to `POST /api/hub/chat`, shows source chips, model/latency and upstream errors as error bubbles,
  and offers quick prompts (Status projektu, Co dalej, Ryzyka, Wyjaśnij architekturę). Model text is rendered
  with textContent only. A `file://` cockpit shows an "Otwórz czat w hubie" button instead of the old
  "bridge not configured" text; the old bridge token (`runtime.json`) is no longer embedded in cockpits.
- Hub project chat backend: `POST /api/hub/chat {slug, messages}` (Origin + CSRF guarded) and
  `GET /api/hub/chat?slug=` (history). The server builds the system prompt (max 24k chars) from the Obsidian
  dossier, STATE.md, ROADMAP.md, README head, ARCHITECTURE.mmd and the hub stats + suggestions, with a visible
  source list (included size, truncation, or the missing/unreadable reason), calls the OpenAI-compatible endpoint
  (default `http://127.0.0.1:8788/v1`; `<hub dir>/config.json` `chat`, `$JIT_HUB_CHAT_URL`, `_MODEL`, `_TIMEOUT`,
  `_API_KEY`; 90 s timeout) and returns the reply in one piece. Upstream failures return 502/504 with the upstream
  HTTP status, never a canned answer. History in `<hub dir>/chats/<slug>.jsonl` (`src/hub/chat*.py`).
- Hub UI at `GET /hub` (`src/health/hub.html`, `hub.js`, `hub.css`): table of every registered project with
  cockpit freshness badge, last activity with branch, open tasks, blockers, 7-day tokens and top suggestion;
  search, sort by activity or name, linked worktrees grouped (collapsible) under their repo, links to the cockpit
  (`/hub/<slug>`), the Obsidian dossier (`obsidian://`) and the folder; Polish labels, SVG icons, dark and light
  theme; missing data shown as missing. `/api/hub/projects` rows gain `worktrees` and `dossier`
  (`src/hub/project_links.py`, same dossier name rules as the cockpit generator).
- Hub API on the Mission Control server (`src/health/hub_routes.py`, data in `src/hub/overview.py`):
  `GET /api/hub/projects` (registry rows with freshness, last branch activity, open tasks, blockers, 7-day tokens
  and top suggestion from the refresher-written stats file; missing inputs reported as missing),
  `GET /api/hub/version?slug=`, `GET /hub/<slug>` (newest of hub copy / repo cockpit, with a CSRF meta tag) and
  `POST /api/hub/refresh?slug=` (forced rebuild, `refresher.refresh_project(force=True)`), POST guarded by an
  allowed Origin (loopback on the server port + `JIT_HUB_ALLOWED_ORIGINS`) and the `X-JIT-Hub-CSRF` token.
- Cockpit tab "Statystyki" (`cockpit/render_stats.js`, loader `cockpit/stats.js`): 30-day usage bars as inline
  SVG (days without stored data drawn as gaps), totals and cost where a source recorded it, observational JIT
  on/off medians with n and the low-n label, the newest A/B batch (date, model, paired median delta with n) and
  suggestions with severity and evidence; every empty or broken section says what is missing. The refresher
  ingests usage once per cycle and writes `<hub dir>/stats/<slug>.json` (`src/hub/stats.py`) before building;
  a changed stats digest rebuilds the cockpit, a stats failure never blocks the build.
- Suggestions engine `src/hub/suggestions.py` (rules in `suggestion_rules_git.py`, `suggestion_rules_files.py`,
  `suggestion_rules_usage.py`, STATE.md blocker parser `suggestion_state.py`): 12 deterministic rules, each
  finding with id, severity, evidence (file/command/value) and one action in Polish: stale STATE.md, diagram
  drift, tracked cockpit, files over 300 lines (top 5), missing tests or test command, CHANGELOG untouched in the
  last 10 code commits, README without quickstart, tracked `.env`, open blockers, 14 idle days with open tasks,
  week-over-week token spike, JIT off in most sessions. Missing inputs are listed as skipped with the reason,
  crashing rules as errors; no model calls.
- Controlled A/B `jit bench ab <project> [--tasks file] [--runs 3] [--model sonnet] [--yes]`
  (`src/hub/bench.py`, `bench_tasks.py`, `bench_store.py`, `bench_cli.py`), generalised from
  `benchmarks/run_jit_ab_opus55.py`: each task runs `claude -p --output-format json` with JIT on and off (arm
  order alternates per run) in a fresh detached worktree, read-only tools (Read, Grep, Glob), no MCP servers, no
  session persistence. JIT off = `JIT_CLAUDE_HOOK=0`, `JIT_SPILL_HOOK=0`, `JIT_COMPACT_HOOK=0` (the switches the
  Claude Code hooks honour). Default tasks: open STATE.md items + one README question (3). Without `--yes` only
  the plan and the estimated number of model calls are printed. Rows (usage, turns, cost, wall time; missing
  values NULL) go to `usage.sqlite` table `ab_runs`; the summary shows per-arm and paired medians with n.
- Observational JIT comparison (`src/hub/jit_compare.py`, `jit_compare_report.py`) and
  `jit hub compare [--days 7] [--project slug] [--json]`: per project and day, Claude/Hermes session-days split
  into "JIT on" (a capsule was recorded for the session id) and "JIT off", with medians of tokens per turn,
  cache-read share, turns per session and tool errors (missing until collected), n per group and metric, the
  label "obserwacja, nie eksperyment" and "za mało danych" below n=20 in either group. No savings value.
- Usage collectors per project (`src/hub/usage.py` + `usage_claude.py`, `usage_dbs.py`, `usage_store.py`,
  `usage_report.py`) and `jit hub usage [--days 7] [--json]`: incremental daily rollups in
  `~/.hermes/state/jit-hub/usage.sqlite` from Claude Code transcripts (byte offsets, one count per API response),
  Hermes `state.db` sessions (read-only, `mode=ro` then `query_only`) and JIT overlay `turn_telemetry`. Worktree
  cwds map to the main project via the registry; each source fails open; missing cost stays NULL.
- `jit cockpit untrack [path] [--yes]` (`src/hub/untrack.py`): when `.planning/state.html` is tracked, runs
  `git rm --cached` and appends the path to `.gitignore` only after an interactive yes or `--yes`; never commits,
  prints the commands to commit. Non-interactive without `--yes`: no change, exit code 2.
- Hub refresher launchd agent (`src/installer/hub_refresher.py`): `jit install` (host `hub-refresher`, macOS only)
  snapshots src to `~/.hermes/state/jit-hub/runtime/current` and writes
  `~/Library/LaunchAgents/io.theones.jit-hub-refresher.plist` (oldest Homebrew python3.11+, `-m init hub refresh
  --interval 60`, KeepAlive, ThrottleInterval 30, log `~/Library/Logs/jit-hub-refresher.log`) without loading it.
  `jit hub install-service` prints the `launchctl bootstrap` command; `--load` boots out a loaded copy and loads.
  `jit uninstall` removes the plist only when the agent is not loaded.
- Cockpit freshness UX (`cockpit/freshness.js`): the header shows "Zbudowano: <time>, źródło: <branch> @ <sha>",
  a yellow notice names a worktree branch with a newer commit than the build source; over http(s) the page polls
  `/api/hub/version?slug=` every 30 s and reloads when the version changes, as file:// it shows a link
  "Otwórz w hubie (zawsze aktualne)". The generator takes `--hub-slug` (passed by the refresher) or looks the
  slug up in the hub registry by path.
- Cockpit worktree activity: `cockpit/worktrees.js` adds `worktrees` (every `git worktree list --porcelain`
  entry with branch, HEAD, last commit time and subject, dirty file count; newest first) and `newestActivity`
  to the cockpit data; the overview tab shows a "Gałęzie robocze" card (8 newest, the rest collapsed).
- Cockpit generator vendored into `cockpit/` (builder, modules, mermaid, templates) with `package.json` and a
  `node --test cockpit/` entry; `config.cockpit_builder()` resolves it for `l1/cockpit_sync.py`, `init.py` and
  Mission Control (`JIT_COCKPIT_BUILDER` overrides, runtime snapshots find the repo via `DEPLOYED_FROM.txt`).
- Project Hub registry `src/hub/` (`~/.hermes/state/jit-hub/projects.json`, `JIT_HUB_DIR` overrides): atomic,
  locked writes, worktrees resolve to their main repo, a corrupt file is backed up and rebuilt. `jit init`
  registers the project; new `jit hub scan [root]` and `jit hub list [--json]`.
- Hub freshness refresher `jit hub refresh [--once] [--interval 60]` (`src/hub/refresher.py`, `signature.py`):
  rebuilds a registered cockpit only when worktree HEADs, `.planning` files or the Obsidian dossier change;
  tracked `state.html` is never rewritten (hub copy in `cockpits/<slug>.html`, via the new builder `--out`),
  per project `state/<slug>.json`, failures isolated and skipped after 3 until the signature changes.

### Fixed
- Turn-1 capsule now carries the hand-curated project card (`<vault>/context/projects/<name>.md`: server, port, URL,
  integrations) ahead of the auto-synced vault note; before, only the vault note was read and facts like the
  production port never reached the model.
- The auto-synced `## Ostatnia Sesja JIT` block (a previous prompt) is stripped from the dossier before injection.
- Runs with an explicit `JIT_STATE_DIR` (benchmarks, probes) no longer rewrite the real Obsidian project note.

### Security
- Removed customer and personal identifiers from code, tests, fixtures and docs: hardcoded project names
  dropped from `l1/scope.py`, private keywords dropped from `context/domain_router.py`, test fixtures switched to
  neutral names (`LedgerApp`, `Thesaiver`).
- Knowhow indexing skips any top-level directory containing a `.jit-ignore` marker, so private document trees no
  longer need a hardcoded name in `KNOWHOW_EXCLUDED_DIRS`.

### Changed
- README headline replaced by a measured "where it helps, where it does not" table that links every number to its
  artifact: EXP-005 is 2.38x (not 2.44x), prompt tokens were not recorded there, SWE-10 has a median -1.1% / total
  +11% prompt-token delta, and the 2026-10-30 Opus 5.5 A/B shows +14% tokens with a known turn-1 scope issue.
- README states how each host integrates the capsule (added in Claude Code / Hermes, history fenced in Agent Zero)
  and which env keys enable outbound calls. Unmeasured claims (sub-3ms engine, <1,500 token cap, >99% savings)
  removed; badge now shows the plain DOI and the real `test.yml` workflow.

### Added
- Hermes context engine plugin (`src/hermes_engine/`, linked as `~/.hermes/plugins/jit` by `jit install`): it extends
  Hermes' built-in `ContextCompressor` (same thresholds, same summaries) and adds `select_context`, which swaps tool
  results older than the last 2 user turns and longer than 1,200 chars for one-line pointers in every request. The
  session transcript is never changed. `JIT_ENGINE_DISABLED=1`, `JIT_ENGINE_KEEP_TURNS`, `JIT_ENGINE_MIN_CHARS` tune it.
  Until now `context.engine: jit` silently fell back to the built-in compressor because the engine only lived in an
  unmerged Hermes PR; every Hermes measurement so far ran without it.
- `benchmarks/run_hermes_engine_checks.py`: runs the engine checks inside Hermes' own interpreter.

### Fixed
- Turn-1 project scope in a local Hermes CLI run: when neither the overlay nor Hermes' `state.db` has a cwd for
  the session (`hermes chat -q` stores `cwd = NULL`), the hook now uses `TERMINAL_CWD`, then the process cwd. Gateway,
  API, cron and subagent platforms never use the process cwd, so there is no cross-session bleed. The 2026-10-30
  Opus 5.5 A/B ran 24/24 turn-1 capsules with scope `general` because of this.

### Added
- Cockpit freshness on every commit (`src/l1/cockpit_sync.py`, entry point `src/l1/post_commit.py`): the git
  post-commit hook now syncs the Obsidian dossier, rebuilds `.planning/state.html` with the sota-starter builder
  (skipped when `state.html` is tracked, so the tree never goes dirty) and prints a warning when
  `.planning/ARCHITECTURE.mmd` is 15+ code commits behind (docs, `.planning` and `*.md` do not count).
- `<ARCHITECTURE_DRIFT_ALERT>` in the capsule next to `<OBSIDIAN_SYNC_ALERT>`, so the agent sees a stale diagram
  at session start instead of trusting it. Runs on Python 3.9 (macOS system python used by git hooks).

### Changed
- Import cycles removed (3 -> 0): `extract_genuine_user_instruction` and `is_synthetic_harness_message` live in
  `context/capsule_policy.py` (re-exported by `hooks.py`), so `context/compiler.py` no longer imports `hooks`;
  `evaluate_all_invariants` lives in `health/diagnostics.py`; `ProjectScanner`, `dossier_stem` and
  `resolve_dossier` live in `context/project_scan.py` (re-exported by `init.py`), so `skills_cli` no longer imports `init`.
- `.planning/ARCHITECTURE.mmd` redrawn from the real package import graph (hosts, entry points, context compiler,
  L0/L1/L2, cognitive, health/telemetry, vault and repo stores).

### Fixed
- Tests no longer write to the real Obsidian vault or project workspaces. `test_session_isolation.py` ran
  `pre_llm_call` against the live `VAULT_DIR`, so `~/Documents/Wojciech/projects/boocco.md` got a pytest session
  (`test_run_persist_999`) and `boocco/.planning/latest_context.xml` pointed at a pytest capsule. An autouse fixture
  in `src/tests/conftest.py` now redirects every module-level copy of the vault/workspace paths to a temp dir, and a
  session guard fails the run if a real dossier ends up containing a pytest temp path.
- `jit <word>` no longer treats an unknown word as a project path: `jit sync` used to crash with a
  `FileNotFoundError` traceback. Now it exits 2 with the list of commands. `jit init <missing-dir>` exits 2 too.
- `jit status` reported the global default tier (`standard`) even after `jit init --tier deep`. `jit init` now
  records the tier in `.planning/jit.json` (merged, other keys kept) and `jit status` shows the project's tier.
- `jit init` on a project with an existing Obsidian dossier kept the old `Ostatni Commit` header, so the
  runtime kept firing `OBSIDIAN_SYNC_ALERT` right after init. It now refreshes only the commit/sync header
  (the hand-written body is untouched) and reports `zachowany, nagłówek commita odświeżony`.
- Stack detection reported `Bazy Danych: Brak` for Node projects using the built-in `node:sqlite` module
  (no package.json entry). Product sources are now scanned for it (bounded, skips `node_modules`/helpers);
  common Node DB drivers (`pg`, `better-sqlite3`, `mysql2`, `mongoose`, Supabase, Kysely, TypeORM) were added.
- Must-have skills flipped between runs when two picks were within ~1% of each other at the last free
  slot (e.g. `llm-proxy-gateways` 12.01 vs `macos-system-maintenance` 12.05). A near-tie (<5%) at the cut
  line now demotes both to optional instead of letting noise decide.
- Dossier header rewrite now uses a callable replacement, so commit messages with backslashes cannot
  break the regex substitution.

## [0.5.1] - 2026-10-17

### Added
- `jit skills --write` also writes `<project>/.hermes/skill-allowlist` (must-have + optional) for Hermes' per-project skills index (NousResearch/hermes-agent#138354); ignored by Hermes versions without that support.

### Fixed
- Keep compiler metadata for `CapsuleResult` and bound fully enriched capsules to the host output limit.
- `jit install --only hermes --active-profile-only` preserves all other Hermes profiles and the snapshots they reference.
- Keep background/MCP host notifications out of direct-user goals; preserve genuine requests following reload notices.
- Ground suggested targets in the current request, separate inferred guidance from user authority, and include line-count reads in working-set telemetry.
- Isolate synthetic invariant/doctor users from production memory/outbox; expose actual scope, disabled L2, and self-test versus end-to-end status.
- Remove the invented fixed token-savings baseline; label historical estimates and unavailable savings in the API/dashboard.
- Read worker files beneath hidden ancestors; supply build dependencies and parent-venv runtime packages to wheel smoke tests.
- `jit init ~` / `jit skills --write ~` no longer write a skill selection for `$HOME`: the stack detected from loose home files is noise and the allowlist landed in `~/.hermes/skill-allowlist` (Hermes' global config dir). `write_selection` now returns `{"skipped": ...}` for `$HOME`; `jit skills --write` exits 1. Test: `test_write_selection_refuses_home_dir`.

## [0.5.0] - 2026-10-14

### Added
- Per-project skill selection: `jit init` now picks must-have / optional skills from `~/.hermes/skills` and relevant knowhow notes from `~/Documents/Wojciech/knowhow` with deterministic scoring (`context/skill_index.py`, `skill_signals.py`, `skill_selector.py`, `STACK_SKILL_HINTS`, `ALWAYS_MUST`, optional `.planning/skills.override.json`). Writes `.planning/SKILLS.md` and merges a `skills` block into `.planning/jit.json`.
- Capsule `[AVAILABLE POINTERS]` lists `@skill:<name>` per must-have skill and one `@skills:optional:` line (names only) read from `.planning/jit.json`.
- `jit skills [path] [--write]` (dry-run by default) and `jit skills sync <worktree>` (symlinks must-have skills into `<worktree>/.claude/skills/`) in `src/skills_cli.py`. Tests: `src/tests/test_skill_selector.py`.
- Pi coding agent host (`src/installer/pi.py`, `integrations/pi/jit-context.ts`): installs the capsule-injection/observation-recording extension into `~/.pi/agent/extensions/` and adds `~/.hermes/skills` to Pi's `settings.json` skills path. Registered in `installer/cli.py` HOSTS.

### Fixed
- Scope is anchored to the working directory: new `l1.scope.scope_from_cwd` (`~/Projects/active/<name>`, git root, worktree `gitdir:` -> main repo) replaces `Path.name` in hooks; `resolve_scope(cwd_scope=)` lets only explicit switch commands change the active scope, other mentioned projects go to retrieval scopes only, and `compile_context` realigns a stale stored scope. Tests: `src/tests/test_scope_cwd_anchor.py`.
- `jit init` stack detection and capsule verify command: Python no longer detected from helper scripts (`scripts/`, `tools/`, `bin/`, `docs/`) without a manifest (reported as `helper_languages`); Node detection adds Vite, Vitest, Lit, Svelte, Vue, Hono, Tailwind, Playwright, `package_manager` from lockfile priority and `test_command` from `scripts.test`; external knowledge is a data table; verify command is `<pm> run test` for Node repos instead of `pytest` from a bare `tests/` dir. Shared logic in `src/context/stack_signals.py`.
- `scope_split` autochecker finding: `config.get_session_dir` pins session storage to the scope the session was first created under (oldest existing dir wins, cached in-process), so a mid-session scope change (`general` -> project) no longer forks overlay DB, meta and capsule into two dirs. Tests: `src/tests/test_session_dir_pinning.py`.
- Turn autochecker false positives: synthetic prompts (`[ASYNC DELEGATION`, `[IMPORTANT:` family) are never aligned against the capsule goal (`capsule_goal_stale`); goals carrying `goal_anchor.ANCHOR_MARKER` are not `capsule_goal_truncated`; `claim_without_proof` ignores negated/conditional claims and output containing exit=0 / `N passed` / HTTP 200 proof.
- JIT scope for delegated subagents and first turns: `get_session_cwd` now falls back to the cwd Hermes stores for that exact session id (`~/.hermes/state.db`, read-only) until a terminal tool reports one. Children that only use file tools previously got scope `general` and an empty capsule (no project state, no JEV facts), e.g. on the local LFM fallback route.
- `jit init`: external resources are deduplicated by (type, target); a project with both SQLAlchemy and SQLModel listed `context7 sqlmodel` twice. Test: `src/tests/test_init_dossier.py::test_external_resources_dedupe_shared_target`.

### Changed
- Classifier and epistemic distiller now call the fast Borg-hosted LLM (`llm.borg.tools`, OpenAI-compatible, default model `gemini-3.1-flash-lite`) through the new shared client `src/l0/borg_llm.py` instead of direct Gemini `generativelanguage.googleapis.com` calls with the rate-limited `GOOGLE_API_KEY`. Base URL/model are configurable via `JIT_LLM_BASE_URL` / `JIT_LLM_MODEL`; the client fails loudly on missing `BORG_TOOLS_LLM_TOKEN`, non-200 responses, or non-HTTPS (non-loopback) endpoints, and the classifier keeps its validated local Ollama fallback. Regression tests: `src/tests/test_borg_llm.py`.

### Security
- Livestream server access guard (`src/health/mission_access.py`): loopback is allowed; the borg proxy (`JIT_MC_TRUSTED_PROXIES`, default `100.118.47.46`) is allowed only with a Borg SSO identity header; every other caller gets 403. Applies to all routes, including SSE.

### Fixed
- Wheel now ships the livestream / Mission Control `*.css` and `*.js` assets (`package-data` only included `*.html`).

### Added
- Small-model profile (`context/small_model.py`): for local 2-9B models (LFM, Qwen, qwen-coder) detected from the hook `model=` field, the capsule gets a ranked list of skill pointers (name + one line, load via `skill_view`), the project brief `.planning/CONTEXT_SMALL.md`, and a hard 4.8k-char cap. Large models are unchanged.
- `jit init --profile small [--model M]` writes `.planning/CONTEXT_SMALL.md` (<=2k chars: stack, verify command, layout, focus, hard rules) and `.planning/jit.json` (`small` profile).
- `jit install` links the Hermes plugin into every profile that lists `ona-context` in `plugins.enabled` (profiles read plugins from their own home; before this they silently ran without JIT).
- Mission Control (`/mc` on the livestream server, port 8766): one window with the live session stream, session history per project (matched by `sessions.cwd`), project status (STATE.md tasks/blockers, git, autochecks, deploy), the architecture diagram, the embedded `.planning/state.html` cockpit and Obsidian SSOT freshness. Read-only API: `/api/mc/projects`, `/api/mc/project`, `/api/mc/sessions`, `/api/mc/whoami`, `/cockpit/<slug>`. Cockpit data comes from the canonical cockpit exporter (`sota-starter/cockpit/export.js`); when it is unavailable the API says so in `cockpit_error`. Spec: `docs/MISSION_CONTROL.md`. Tests: `src/tests/test_mission_control.py`.
- Local Edge Autonomous Worker (`src/worker/` and `jit solve` / `jit worker` CLI command): enables running 100% offline agentic bugfixing using local edge models (LiquidAI LFM 2.5 2.6B-64k, Qwen 3.8/2.5) on Apple Silicon Metal via Ollama. Automatically compiles the JIT workspace capsule, executes a multi-turn tool calling loop (`search_files`, `read_file`, `patch`, `run_tests`), applies surgical patches, and verifies fixes with test suite (exit 0).
- SWE-Bench empirical benchmark for edge models (`benchmarks/run_swe_local_lfm.py`): empirical evaluation of `lfm2.5:2.6b-64k` across `bez_jit`, `jit_bez_jev`, and `jit_z_jev` on real repository tasks (`django__django-15400`), proving -40% turn reduction, -67% discovery reduction, -32% wall clock speedup (14.4s vs 21.2s), and 100% test suite pass rate with zero cloud LLM cost.
- Case study and empirical benchmark section in `README.md` ("Edge / On-Device Autonomy: LiquidAI LFM 2.5 (2.6B-64k) on Apple Silicon Metal").
- Test suite coverage in `src/tests/test_local_worker.py` covering workspace capsule compilation and multi-turn tool execution.

### Changed
- `src/context/cascade_distiller.py`: Tier 2 local classifier fallback now prioritizes ultra-fast edge model `lfm2.5:2.6b-64k` (prefill 520 tok/s on Metal) with fallback to `qwen3.8:jit` and `qwen2.5-coder:7b`, with configurable timeout `JIT_LOCAL_TIMEOUT` (default 2.5s).
- `src/init.py`: registered `worker` and `solve` subcommands in `known_cmds` and CLI parser routing.
- Workflow `.github/workflows/agent-zero-mirror.yml`: every push to `master` touching `integrations/agent-zero/**` (or a manual dispatch) rsyncs the plugin to the root of `wojciechwiesner/jit-context-os` and pushes a regular `chore(sync): mirror integrations/agent-zero from jit-context@<sha>` commit (no force-push, no history rewrite). Needs the write deploy key secret `JIT_CONTEXT_OS_DEPLOY_KEY`. `jit-context-os` is now a read-only mirror; edit the plugin here.
- `integrations/agent-zero/`: reconciled drift with `jit-context-os` before the first sync so the mirror's `--delete` loses nothing: ported `CHANGELOG.md`, `CITATION.cff`, `docs/plans/2026-09-21-jev-bridge-plan.md` and `.planning/` (STATE, THOUGHTS, ARCHITECTURE), and merged the features, configuration table (corrected to real `default_config.yaml` keys) and benchmark snapshot from its README.
- Claude Code hooks now import an immutable runtime snapshot instead of the live dev checkout. `jit install` copies `src/` to `~/.claude/jit-context-runtime/src-<head>[-dirty]-<timestamp>/` (with `DEPLOYED_FROM.txt` and precompiled bytecode) and points `current` at it. The new `hooks/jit_src_path.py` resolves `JIT_SRC` > `JIT_DEV_LIVE=1` (live `~/.jit-context/src`) > snapshot > live fallback, so a half-finished edit in the checkout can no longer break running hooks. `jit uninstall` removes the runtime directory.
- `AGENTS.md` (imported by `CLAUDE.md`) and a README "Development workflow" section: never edit deployed copies; fix in the repo, test, commit, `jit install`, push.

### Changed
- `agent-zero-release.yml`: the release ZIP excludes the plugin's `.planning/` and `docs/`.

### Fixed
- `l0/epistemics.py` + new `l0/claim_support.py`: the conscience gate treated "answer text occurs in tool output" as "evidence supports the answer". Reported publicly in langgenius/dify discussion #41966 against `8b6a119`: `"retry the same UPDATE"` was `VERIFIED/GROUNDED_EXACT` from evidence saying `"do not retry the same UPDATE"`, and `"42"` was `VERIFIED/COMPUTED` from a `python_exec` output of `"result: 17"`. Traceability and support are now separate checks. An exact match whose every occurrence is directly negated (up to two words before it) is `UNVERIFIED: CONTRADICTED_BY_NEGATION`. A `COMPUTED` answer (successful run, value absent from the output) is `UNVERIFIED: NOT_IN_COMPUTED_OUTPUT`. `GateDecision.evidence_refs` now carries `[grounding, support]`. This is a deterministic heuristic, not semantic entailment; the limits are documented in the module docstring. Regression tests: `src/tests/test_claim_support.py`.
- `installer/claude_code.py`: `SPILL_MATCHER` (the PostToolUse matcher that triggers `jit-spillover-hook.py`) did not cover `ListMcpResourcesTool`, `ReadMcpResourceTool`, `ReadMcpResourceDirTool` — the three generic MCP resource-access tools, which are not prefixed `mcp__<server>__` and so were never matched by `mcp__.*`. Large resource reads (e.g. full Notion pages, Drive files) went straight into context with no spillover. Matcher now includes all three.
- `install.sh`: hooks and the `jit` CLI were registered against whatever bare interpreter `find_python()` picked, with the package's dependencies never installed into it. Any host missing `httpx`/`pydantic`/`requests` system-wide (e.g. a fresh Arch/Omarchy `python3.14` with no `pip`) got every `SessionStart`/`UserPromptSubmit` hook throwing `ModuleNotFoundError` on every prompt. The installer now provisions `.jit-context/.venv` (via `uv venv` when available, else `python -m venv`), installs the package into it (`uv pip install`/`pip install -e .`), and points every downstream `sys.executable`-based registration (Claude Code, Agent Zero, ...) at that interpreter instead.
- `l2/client.py`: `import httpx` and `httpx.Client(...)` construction ran unconditionally at module import time, reachable transitively from `context/compiler.py` (imported by the core capsule-compiling hook) regardless of `JIT_L2_ENABLED`. A missing `httpx` broke 100% of context injection, not just the opt-in L2 feature it belonged to. The client is now constructed lazily on first use inside the existing fail-open `try/except`, so a missing dependency degrades to "L2 unavailable" instead of crashing every hook.

### Changed
- `pyproject.toml`: dropped `pandas`, `pypdf`, `python-docx`, `python-pptx`, `openpyxl`, `youtube-transcript-api`, `tabulate` from core `dependencies` — none are imported anywhere under `src/` (the installed hook/CLI runtime only needs `httpx`, `pydantic`, `requests`); they were only used by `benchmarks/`, which isn't part of the installed package. Moved to a new `benchmarks` optional-dependencies group. Cuts every fresh install from 10 dependencies (several of them heavy, e.g. pandas) down to 3.
- Snapshot logic moved from `installer/hermes.py` to `installer/common.py` (`create_snapshot`, `prune_snapshots`, `relink`, `remove_tree`) and shared by Hermes and Claude Code. Every install now creates a fresh snapshot (Hermes used to reuse one per git HEAD, so uncommitted changes were never redeployed). Snapshots are read-only (`a-w`), and only the newest 3 are kept; the active one is never pruned. `remove_tree` restores write bits before deleting.
- `git_head()` uses `git rev-parse`, so snapshots deployed from a git worktree carry the real commit instead of `local`.

## [0.3.0] - 2026-09-28

One-line installer for every agent host, the OpenCode plugin in the monorepo, and Agent Zero plugin 0.4.1. The entries below cover everything since 0.2.11; the two dated groups are work landed on 2026-09-26/28 and 2026-09-24.

### Changed
- L2 deep retrieval (Borg Broker) is now opt-in via `JIT_L2_ENABLED=1`. The broker route `/api/v1/context/search` is not deployed (404), so every trigger phrase cost ~1.1 s for nothing (capsule 3067 ms -> 1925 ms on a trigger prompt).

### Fixed
- Agent Zero plugin `jev_bridge/judge.py`: `tokens()` now folds diacritics before the ASCII token regex (same as core `fold_text`), so `połączenie wdrożenie usługi` gives `polaczenie, wdrozenie, uslugi` instead of `czenie, enie, ugi, wdro`. This also fixes JEV rerank and distill, which reuse `tokens()`.
- `install.sh`: the health check ran `src/health/doctor.py` directly, which always failed with `ModuleNotFoundError: l0` (hidden by `|| true`); it now runs `jit doctor`. It now also finds a Python 3.11+ (stock macOS python3 is 3.9) or installs one with `uv`.
- `jit init` stack detection now reads `package.json` in first-level subdirectories too (e.g. `site/`), not only the repo root. Before, a Next.js app in `site/` next to Python scripts was profiled as Python/FastAPI only (luna_salon), so the capsule suggested FastAPI docs instead of Next.js.
- `context/compiler.py`: L0 verified facts are now JEV-ranked too (previously only rare L2 recalls were), and they are loaded with a dedicated query (`l0.overlay.get_active_facts`, 30 newest) instead of being filtered out of the 10 newest overlays, where user statements crowded them out. First live `jev sync` in the Claude Code capsule: 18 facts scored in 360 ms.
- `l0/db.py`: schema migrations now run on existing overlay DBs. `get_db()` used to apply the schema only when the file did not exist, so long-lived session DBs (1059 of 1139 locally) never got `tool_routing` or `llm_metrics.tool_names_json`, and every turn logged `no such table: tool_routing` / `no such column: tool_names_json`. Init is now gated on `PRAGMA user_version` (`SCHEMA_VERSION = 2`); telemetry schema errors are printed instead of swallowed. Regression test: `src/tests/test_db_schema_migration.py`.

### Added
- One-line installer for every agent host: `install.sh` now runs `jit install`, which detects and wires Claude Code (hooks + idempotent `settings.json` merge), Hermes (immutable plugin snapshot + gateway restart), OpenCode (npm package, or a local bundle until it is published) and Agent Zero (checkout or Docker container, plugin `data/` kept). `jit uninstall`, `--only`, `--dry-run`; backups before every config write; one failing host does not stop the others. Tests: `src/tests/test_installer.py`.
- Agent Zero plugin 0.4.1: README states `jit-context` as the source of truth (the `jit-context-os` repo is its root-level mirror for the Plugin Hub) and lists the three install paths; workflow `agent-zero-release.yml` publishes `jit_context-<version>.zip` on `a0-v*` tags after running the plugin tests; `jit install` runs the plugin's `execute.py` self-test after copying.
- `integrations/claude-code/hooks/`: the Claude Code hooks (capsule, compaction essentials, tool-output spillover) now ship with the repo instead of living only in `~/.claude/hooks`.
- `integrations/opencode/`: native OpenCode plugin (`opencode-plugin-jit-context` 0.1.0, TypeScript/Bun, MIT), moved in from a standalone repo with its history. It injects the scoped capsule via `experimental.chat.system.transform`, records edits, and runs fail-open. A/B test (median of 4 runs, one memory-dependent task): 8.6 s vs 42.4 s, 0 vs 14.5 tool calls, past-session decision recovered 4/4 vs 0/4. CI job `opencode-plugin` runs `bun run check`.
- README: the OpenCode MCP snippet now uses the real `opencode.json` `mcp` schema (`type: local`, `command` array) instead of `mcpServers`.
- Per-turn autochecker (`src/telemetry/turn_audit.py`, rules in `turn_audit_rules.py`): after every Hermes turn the `post_llm_call` hook audits, in a daemon thread and without any LLM or network call, the chain project goal (`.planning/STATE.md` Active Goal) -> user prompt -> spec / acceptance criteria -> capsule goal -> output, plus harness efficiency (tool error rate, duplicate calls, re-reads, truncation re-fetches, turn length, hook latency, capsule size, scope split). Reports go to `~/.hermes/state/ona-context/audits/<session>.jsonl`; disable with `JIT_TURN_AUDIT=0`. Backfill: `python -m telemetry.turn_audit --session <id>`.
- Improvement backlog `jitjevmods.md` (`src/telemetry/jitjevmods.py`): findings are merged by key with a counter and up to 3 evidence samples; `mods.json` in the audits dir is the source of truth (edit `status` there). First entries include GAIA runner defects measured on the stopped `gemini_full165` run (41 tasks): 30/160 `python_exec` calls failed with NameError (no state between calls), 13 with SyntaxError from auto-print wrapping a trailing comment, 14/41 answers forced by the turn budget.
- Live panel (`jit-livestream`, http://127.0.0.1:8766/live): session mode with live terminal, tool orbit, call rhythm, working set and per-turn JIT telemetry; benchmark mode for GAIA runs; "Autochecker · per turn" card with score bars, the alignment chain of the last turn and the open mods.
- The JIT status block prints the per-session live panel link (`JIT_LIVESTREAM_URL`, default http://127.0.0.1:8766).
- `benchmarks/run_gaia_full_cognitive_system.py --levels 1,2,3`: run any mix of GAIA levels (default `1`); used for the stopped `gemini_full165` run (41 tasks, 32 clean, 23 verified).
- `wynajmujemy_slice` panel: JEV report (remote scorer model, HTTP status, latency, per-fact scores, hybrid rank) saved to `results/wynajmujemy_slice/jev.json`; the recorded run passed with HTTP 200 and no fallback. The `agent_workdir` solution passes 22/22 slice tests.
- `.cmux/dock.json`: cmux dock controls for the JIT Livestream panel and its server.

### Fixed
- Live panel stopped listing runs after a few hours (`OSError: [Errno 24] Too many open files`): `with sqlite3.connect()` commits but never closes, so every 2 s poll leaked handles. `_ro()` in `livestream_data.py` / `livestream_session.py` and the three reads in `telemetry/turn_audit.py` (runs inside the gateway) now close their connections; 30 snapshots keep the fd count flat.
- Observatory showed zeros and an empty turn timeline: since per-session isolation (2026-09-17) hooks write `turn_telemetry` / `llm_metrics` to `sessions/<project>/<session>/overlay_<session>.db`, while `/api/metrics` still read only the global `session_overlay.db`. It now aggregates the global DB plus per-session DBs touched in the window; the Session tab means the Hermes session of the latest turn (not the server uptime), and DBs open with `PRAGMA query_only` because `mode=ro` failed on WAL files without `-shm`.
- `config.livestream_session_url` used `str | None`, which crashed the Observatory (`/usr/bin/python3` 3.9) on import; now `Optional[str]`.
- GAIA OpenAI-compatible loop: local workers get `max_tokens` 6144 (was 2048) and a 400 s timeout; a tool call cut off before its JSON closed ("invalid tool call arguments") is retried up to twice with a request for a shorter call instead of ending the task with an empty answer.
- GAIA L1 qwen3.8:jit rerun (first 10 tasks, 15 turns, `--judge`, commit `7fe938d`): 8/10 exact, 8/10 verified, 0 HTTP 400, 4 HTTP 500 from llama-server (truncated tool-call JSON). Before the history fix and without the judge: 3/10. Raw files: `benchmarks/results/gaia_loop_guard/qwen38jit_t15_judge_10.{json,log}`.
- `src/cognitive/loop_guard.py`: deterministic in-loop controller for the GAIA worker (Gemini and OpenAI-compatible loops). It skips exact-repeat tool calls, detects near-repeat searches and no-progress streaks (novelty < 10% for 3 calls), nudges a strategy change, warns 2 turns before the budget ends and disables tools on the reserved last turn so the model must answer.
- `--max_turns` / `GAIA_MAX_TURNS` for the cognitive GAIA runner (default 15, was a hardcoded 8 that was never passed to the worker).
- `src/context/goal_anchor.py`: the capsule Goal is a verbatim extract of the user prompt (max 300 chars) instead of a paraphrase; the current prompt is no longer duplicated into PRIOR.
- `src/cognitive/judge.py` (Rozwaga): when Sumienie marks an answer UNVERIFIED, a second attempt runs and the judge prefers the candidate Sumienie verifies; an LLM judge is used only when neither or both verify.
- Sumienie (`src/l0/epistemics.py`) checks three things: grounding in collected tool evidence, expected answer format, and whether the answer was forced by the turn budget.
- `vision_inspect` tool; image attachments are sent to the worker as pixels.
- `tool_routing` telemetry table comparing recommended vs used tools; the tool-call counter is now populated.

### Changed
- Rozwaga runs for any worker: OpenAI-compatible (Ollama) workers get the second attempt at temperature 0.7 and the same local model as a tool-less judge. It was Gemini-only before, so earlier local-model runs had no judge.
- GAIA result provenance reads the real `git rev-parse` SHA (with `-dirty`), the `pyproject.toml` version and `judge_enabled`. It was hardcoded to `71cb284` / `0.2.8`.
- OpenAI-compatible worker errors print the HTTP response body, so a 400 shows its cause.
- A plain-text worker turn (no tool call, no parsable answer) is followed by a short user continuation. Without it Ollama rejected the next request with HTTP 400 ("Cannot have 2 or more assistant messages at the end of the list") and the task ended early; this affected the earlier qwen3.8:jit run.
- GAIA runner sends the question once and omits an empty COGNITIVE BUS block.
- List answers are scored element-wise (a fraction list no longer passes on a prefix match).

### Measured (GAIA validation, N=53, gemini-3.8-flash, STANDARD + Sumienie + Rozwaga `--judge`, 15 turns, single run)
- 47/53 exact after normalization (49/53 by the runner's clean scorer), 39/53 VERIFIED by Sumienie, avg 62 s per task (36 s without the judge).
- Against the 15-turn run without the judge (45 exact): +4 / -2 tasks. Rozwaga ran on 16 tasks and changed the answer 3 times (2 to correct, 1 to wrong). Most of the +2 is not attributable to the judge in a single run.

### Measured (8 previously failing GAIA L1 tasks, gemini-3.8-flash, `--judge`, single run)
- 5/8 now correct with the element-wise scorer (the runner log reports 6/8 with the old scorer). All 3 judge rescues were cases where Sumienie verified exactly one of two candidates. This is a failure-slice probe, not a benchmark score.

### Fixed
- Post-loop synthesis sent the history without tool declarations; Gemini answered with a functionCall and `except: pass` hid it, producing 14/53 empty answers. Synthesis and forced turns now declare tools with `functionCallingConfig: NONE` and log failures.
- Final-answer parsing returned the literal `FINAL ANSWER` when the model echoed the instruction; `extract_final_answer()` takes the last non-placeholder marker and strips markdown.

### Measured (GAIA validation, N=53, gemini-3.8-flash, STANDARD mode, single run each)
- Before: 36/53 (14 empty answers). Same 8 turns with the fixes: 42/53 (0 empty). 15 turns: 47/53 (88.7%, 0 empty; +11 / -0 vs before).
- The cognitive pre-pipeline (LFM2 sensory + planner) measured 36/53 vs STANDARD 36/53, with 4 tasks flipping each way. The gain comes from harness fixes, not from the cognitive layers.

### Landed 2026-09-24 (part of 0.3.0)

### Added
- Added the independently versioned Agent Zero v0.4.0 JIT/JEV plugin under `integrations/agent-zero/` with its Apache-2.0 license, host-specific install guidance, isolated adapter tests and dual-suite CI. The deployment record and Hermes upstream PR status are documented separately in `docs/plans/2026-09-24-agent-zero-integration.md`.
- Added a wheel-level distribution test that installs the CLI in a separate virtual environment, probes an ephemeral localhost Observatory, verifies bundled HTML/manifest files, and asserts a missing Hermes plugin yields a nonzero doctor exit.

### Fixed
- MCP `get_jit_context` returned the capsule of whatever Hermes session was active, whatever `scope` was requested: it sent `?scope=`, which the Observatory ignores. It now sends `?project=` and rejects a capsule whose scope differs from the requested one. The Observatory serves the newest session of a project on a `project`-only request and reports `no_project_session` instead of falling back to the global live file. Also adds the missing `import urllib.parse`. Covered by `src/tests/test_mcp_scope.py`; 2 of its 4 tests fail on the previous code.
- MCP server L0 fallback (`get_jit_context` when the Observatory is down) could not read the live Hermes WAL database: `mode=ro` URI connections failed with "unable to open database file". It now opens a normal connection with `PRAGMA query_only`, which stays read-only. It reads only the scoped `session_overlay` table and filters by scope in SQL, so the unscoped Hermes `overlay` table can no longer leak other sessions' messages into a project capsule.
- JEV scores now actually reach the capsule. Previously `compiler.py` fired the prefetch and reranked in the same call with
  exact-text cache keys and positional fact keys (`fact_{i}`), so the remote result was almost never used. Now: content-addressed
  fact keys (`fact_key`), cache keyed by the normalized token set, and fuzzy reuse (token Jaccard >= 0.5, TTL 300 s) so a prefetch
  from turn N reranks turn N+1. Measured against the live API: prefetch lands in 0.73 s, the next paraphrased turn ranks the
  relevant fact first, rerank 0.16 ms.
- The JEV tokenizer handles Polish: Unicode-aware, diacritics folded (`połączenie` == `polaczenie`), words no longer split on
  non-ASCII letters. Duplicate stopwords removed.
- `jit init` no longer strips a trailing `-vN` from the dossier name and no longer overwrites an existing Obsidian note. The written stem matches runtime lookup. A legacy stripped file is kept and used only when the canonical note is missing.
- Declared `httpx` and `pydantic` as core runtime dependencies after the clean-environment CI run exposed missing imports.
- Corrected the `jit`, `jit-doctor` and `jit-observatory` wheel entrypoints; explicitly ship dashboard HTML and the plugin manifest, exclude test modules from the wheel, and align the advertised Python minimum with CI (3.11).
- Doctor summaries now reflect measured checks instead of unconditional PASS lines; WARN/degraded/absent checks block readiness, and the CLI exits nonzero when the plugin or Observatory is unavailable.

## [0.2.11] - 2026-09-23

### Fixed
- The SWE fixture agent loop now records per-task JEV telemetry: resolved model, HTTP status, usage, and fallback_count. A live call and a heuristic fallback are separate labels.
- Committed `benchmarks/results/swe_10_jev_live_agent_loop.json` from a fresh `jit_z_jev` run. All 10 fixture tasks used `typesafe/jev-1.13-20260917`, HTTP 200, fallback_count 0. This file is not a full SWE-bench score and is not a same-session comparison against the haystack run.

## [0.2.10] - 2026-09-23

### Fixed
- Relabeled the 10-task harness as SWE-bench-style isolated fixtures, not full Django/Astropy/Flask/Requests/Sympy/pytest checkouts.
- Separated the Synthapse 2.44x / -59% paired run from the fixture battle. The committed Gemini fixture log is 11.3% shorter wall clock (150.9s to 133.9s), -31.3% turns, -52.6% discovery ops, and 9/10 on the path labeled JIT+JEV.
- Stated that the agent loop does not record live JEV versus heuristic fallback. The live scoring replay is a separate artifact.

## [0.2.9] - 2026-09-23

### Added & SOTA
- **TypeSafe JEV Decision Engine (`src/cognitive/jev_engine.py`)**:
  - Integrated TypeSafe JEV (~typesafe/jev-latest, $0.042/M input, free output, 70-200ms) as a System 1 Epistemic Context Gate.
  - Sub-millisecond prefetch and cache read (<0.05ms) in daemon threads, eliminating latency on the agent hot-path.
  - Implemented CircuitBreaker with Invariant I6 (Fail-Open) falling back to deterministic token overlap on timeouts or rate-limits with zero agent crashes.
- **Domain & Tool Source Router (`src/context/domain_router.py`)**:
  - Deterministic routing of user intents to specific subsystems and toolsets without recursive `find`/`grep` filesystem crawls.
- **SWE-bench 10-Task Battle & Empirical Telemetry**:
  - Achieved -31.3% reduction in multi-turn cycles (4.6 vs 6.7 avg turns) and -52.6% cut in blind discovery operations (18 vs 38 ops) across Django, Astropy, Flask, Requests, Sympy, and Pytest.
  - Published interactive Tab 5 to [theones.io/benchmark/](https://theones.io/benchmark/) and architectural deep dive on [theones.io/blog/](https://theones.io/blog/jit-jev-context-the-first-production-agent-runtime).

## [0.2.8] - 2026-09-18

### Added & Fixed (Epistemic Conscience Architecture)
- **Option D: Deterministic Conscience Gate (`benchmarks/run_gaia_full_cognitive_system.py`)**:
  - Completely stripped Sumienie of LLM answer ghostwriting/rewriting rights.
  - Implemented typed `GateDecision` (`VERIFIED`, `REJECTED`, `REPAIR_REQUIRED`, `UNDECIDABLE`).
  - Hard gate automatically rejects unhandled tool exceptions and confessed model inabilities.
  - Normalizer limited to deterministic unit conversions without altering semantic payload.
- **Subconscious Schema Sanitation (`run_subconscious_extraction`)**:
  - Replaced ambiguous `core_facts` with literal `observations` (authority 0.9) and speculative `hypotheses` (authority 0.0).
  - Eliminates self-poisoning where parametric hallucinations masquerade as facts.
- **Multimodal & Multiformat File Ingestion Pipeline**:
  - Native parsing for `.docx` (tables/text), `.xlsx` (cell data + fill color codes), `.pptx` (slides), `.pdf`, `.mp3` (audio transcription), and `.png` (vision grounding).
  - Downloaded and grounded all 11 GAIA Level 1 validation files to `/tmp/gaia/files/`.
- **Comprehensive Provenance Metadata**:
  - Injected `run_id`, `attempt_id`, `git_commit`, `jit_version`, `worker_model`, `conscience_version` into all benchmark artifacts.

## [0.2.7] - 2026-09-18

### Added
- **Invariant I11: No Epistemically Equivalent Retry (`src/l0/epistemics.py`, `src/health/invariants.py`)**:
  - Implemented typed epistemic rejections (`MISSING_EVIDENCE`, `FORMAT_MISMATCH`, `CONTRADICTED`, `INVARIANT_VIOLATION`, `STALE_EVIDENCE`, `UNDECIDABLE`).
  - Prohibits duplicate retries with identical tools, inputs, or evidence states without new information, killing agent loops at the runtime boundary.
  - Doctor diagnostic updated to verify all 11 Invariants (`Invariants I1–I11: 11/11 PASS`).
- **Structured Evidence Objects & Content Anchoring (`src/l0/tool_buffer.py`)**:
  - `EvidenceObject` schema binding claims directly to content-addressed raw blobs with verifiable byte ranges (`[start, end]`).
  - Added `extract_evidence_objects` and `dereference_evidence` to eliminate lossy epistemic compression between raw tool output and reasoning.
- **3-Stage Unabridged Tool Buffer Pipeline (`src/l0/tool_buffer.py`)**:
  - Eliminated arbitrary `[:N]` string slicing across web extract, search grounding, and file read tools.
  - Complete tool outputs are written immediately to `/tmp/jit_tools/*.raw` before deterministic sanitization and intent-grounded distillation.
- **Realtime Animated ANSI Telemetry Stream (`jit stream` / `src/telemetry/stream.py`)**:
  - Live 8-10 FPS terminal dashboard displaying Token Reduction %, Latency/Timings, Active Model, Speed (tok/s), and real-time SQLite WAL ticker.
- **Full Cognitive System Benchmark on GAIA Level 1**:
  - Verified 4/5 tasks (80.0% accuracy) on GAIA Level 1 benchmarks with full numeric preservation (e.g. 0.1777 fish bag volume, 17 Earth-Moon thousand hours).

## [0.2.6] - 2026-09-15

### Added
- **Per-Session URL Routing & Session Switcher in Live Observatory (`/live?session={session_id}`)**:
  - Live preview URL now dynamically binds to the active session (`/live?session={session_id}`), locking the view to that session even if background cron jobs or parallel workers execute turns.
  - Interactive session switcher dropdown in `live_context.html` allowing one-click navigation across recent sessions from all project scopes.
  - CLI status banner updated to output exact per-session live preview links.
- **1:1 Session Isolation Sandbox (`src/config.py`, `src/l0/db.py`, `src/hooks.py`)**:
  - Partitioned per-session storage under `{project}/.planning/sessions/{session_id}/` in the project repository and central store `~/.hermes/state/ona-context/sessions/{project}/{session_id}/`.
  - Dedicated `overlay_{session_id}.db` SQLite WAL and physical `ona_context_{session_id}.xml` snapshot written on every turn.
  - Project-level symlink `{project}/.planning/latest_context.xml` and automated `.planning/.gitignore` protection.
  - Obsidian SSOT Live Session Bridge (`src/l1/obsidian_sync.py`): automatic lean snapshot in `~/Documents/Wojciech/projects/{project}.md` (`## Ostatnia Sesja JIT`) with goal, active files, and capsule pointer, completely preventing epistemic self-poisoning.
  - Extended project aliases in `src/l1/scope.py` for `boocco` (`book.co`, `booc.co`, `boocco-web`).
  - Unit & regression test suite `src/tests/test_session_isolation.py` (30/30 tests passing).

### Fixed
- **Cross-Session Context Bleeding (Process CWD Leak)**:
  - Eliminated fallback to process-level `Path.cwd()`, ensuring fresh sessions without registered CWD default to `general` instead of inheriting the gateway daemon's working directory.
- **Nested Capsule Self-Poisoning**:
  - Sanitized input prompts to ignore quoted `<ONA_CONTEXT>` blocks from previous session logs or test briefs, preventing foreign project scope hijacking.

## [0.2.5] - 2026-09-08

### Added
- **SOTA High-Resolution Coding Capsule Architecture (`src/context/cascade_distiller.py`, `src/context/compiler.py`)**:
  - Implemented 4 high-resolution levers: `[DEV RUNTIME & VERIFICATION]` (cwd, verify command, git state, allowed tools), `[WORKING SET & CONTRACTS]` (actively read/mutated modules), `[ACTIVE INVARIANTS]` (auto-extracted from `.planning/STATE.md`), and `[AVAILABLE POINTERS]` (specification & knowhow links).
  - Added JIT Prompt Enhancer generating concrete technical specifications (`Enhanced Technical Spec`), observable verification conditions (`Acceptance Criteria`), and primary target files (`Target Files`) without overriding direct user intent (Invariant I1).
  - Added automatic epistemic intent tagging (`BUG_REPORT`, `FEATURE_SPEC`, `COMMAND`, `QUERY`, `DIRECT_TASK`).
  - Calibrated elastic context budget to the optimal sweet spot: 800–1,800 tokens (`direct_fix: 6000` chars, `feature: 9500` chars), qualifying for LLM Prompt Caching (>=1,024 tokens) while completely preventing working set amnesia.
- **Value-First Open-Source Narrative & SOTA Positioning (`README.md`)**:
  - Repositioned project documentation from academic jargon to high-impact developer marketing: "The Just-In-Time Context OS for AI Agents".
  - Clear value levers highlighting empirical 2.44x speedup, 61.4% fewer turns, zero amnesia loops, and elimination of the "Haystack Tax".
- **Formal Invariant & Claims Specification (`docs/SPECYFIKACJA.md`, `docs/audits/2026-09-08-baseline.md`)**:
  - Published baseline audit and invariant contract specification for Invariants I1–I10.
- **Tool Evidence Lifecycle (`src/l0/tool_evidence.py`, `src/l0/overlay.py`)**:
  - Typed tool evidence models (`EvidenceStatus`, `ClaimScope`, `OperationKind`) enforcing strict verified boundaries for mutations, process exits, and reads.
- **Unit Test Suite for Coding Capsule (`src/tests/test_coding_capsule.py`)**:
  - 28/28 unit and invariant tests passing (exit 0).

### Fixed
- **Literal Fidelity & Cleaner Error Masking (`src/context/cascade_distiller.py`, `src/context/renderer.py`)**:
  - Neutral omission markers replacing fabricated progress phrases; preserved error keywords in terminal output.
  - XML attribute and content escaping preventing premature tag closure and instruction injection.
- **Synthetic Experiment Labeling (`benchmarks/EXP-001..004.json`, `src/health/`)**:
  - Explicitly labeled synthetic baseline datasets and decoupled them from empirical live telemetry.
- **Path Traversal Containment (`src/l1/project_cache.py`)**:
  - Enforced `is_relative_to` checks preventing traversal outside allowed vault or project directories.

## [0.2.4] - 2026-09-08

### Added
- **Physical Benchmark EXP-008 (`src/health/exp008_tool_epistemics.py`)**:
  - Live E2E test verifying Invariant I3/I4: assistant assertion without runtime tool proof carries 0.0 weight; verified tool failure is reported with 100% truth against `gemini-3.8-flash`.
- **Dynamic Hot-Reloading (`src/hooks.py`)**:
  - `hot_reload_jit_modules()` in `pre_llm_call()` automatically detecting file `mtime` changes in `~/.hermes/plugins/ona-context/` and reloading modules in `sys.modules` without requiring session restarts.
- **Runtime Session CWD Tracking (`src/hooks.py`, `src/l0/db.py`, `src/l0/overlay.py`)**:
  - Added `last_cwd` column to `sessions` table in SQLite WAL overlay.
  - Automatically tracking `cd` commands and terminal runner directories in `post_tool_call()`.

### Fixed
- **Strict Scope Isolation & Anti-Bleed (`src/l1/project_cache.py`, `src/l1/scope.py`)**:
  - Scope `general` or `unknown` returns `None` rather than accidentally injecting an arbitrary working directory's `STATE.md`.
  - Added project name normalization (`normalize_project_name()`) and expanded `KNOWN_PROJECTS` with `synthapse`, `hermes-jit-context-os`, `jit-context`.
- **Harness Message Filtering & User Intent Protection (`src/hooks.py`, `src/l0/overlay.py`)**:
  - Added `is_synthetic_harness_message()` detecting curator skill triggers, async delegation callbacks, `/btw` side-questions, and canon injections.
  - Sinks synthetic harness events with `origin='harness_event'` (reduced authority) and retrieves latest authentic `direct_user` goal from SQLite WAL.

## [0.2.3] - 2026-09-08

### Fixed
- **Runtime Tool Verification & Fact Extraction (`src/hooks.py`, `src/l0/overlay.py`, `src/l0/epistemics.py`)**:
  - Fixed authority calculation for `tool_observation` (0.9) and `runtime_tool_verified` (1.0).
  - Added deterministic tool execution parser in `post_tool_call`: verified `exit_code: 0` for commands and verified writes for files are extracted as concrete facts with authority 1.0.
  - Sinks verified tool outputs directly into SQLite WAL `overlay` table so runtime proofs survive across session turns.
- **Invariant I1 Enforcement & Prior Instructions Preservation (`src/context/cascade_distiller.py`, `src/context/compiler.py`)**:
  - Guaranteed verbatim preservation of direct user prompt in `[CURRENT — direct user]`.
  - Added dedicated `[PRIOR USER INSTRUCTIONS]` and `[VERIFIED RUNTIME PROOFS (Authority 1.0)]` sections to `<ONA_CONTEXT>` capsule.
  - Implemented `CapsuleResult(str)` wrapper enabling backward-compatible string checks and tuple unpacking.
  - Added comprehensive test coverage in `src/tests/test_invariants.py` for tool verification and anti-hallucination guarantees.

## [0.2.2] - 2026-09-08

### Added
- **SOTA Linear & Raycast Observatory Dashboard (`src/health/dashboard.html`)**:
  - Dark graphite `#090A0F` canvas with translucent glassmorphic panels and subtle emerald status glows.
  - Zero-emoji UI: 100% crisp Lucide SVG vector iconography (1.5px stroke).
  - Live Bento Grid featuring real-time JIT Scope badge, L0/L1 latencies, and active model quotas.
  - Interactive Turn Timeline with live modal inspector for generated `<ONA_CONTEXT>` capsules.
  - Dedicated Invariants I1–I10 verification matrix with real-time status pulses.

## [0.2.1] - 2026-09-08

### Added
- **Active Clarification Gate (`src/context/compiler.py`, `src/hooks.py`)**:
  - Automatically assesses context certainty (`confidence < 0.85`).
  - Injects mandatory `<CLARIFICATION_REQUIRED>` directive into prompt preventing speculative or irreversible actions.
  - Surfaces real-time `⚠️ LOW CONF` indicator badge in CLI stream.
- **Deep & XHigh Knowledge Synthesis (`src/init.py`)**:
  - `jit init --tier deep`: Automatically links relevant knowhow canon from `~/Documents/Wojciech/knowhow/`.
  - Generates authoritative, up-to-date SOTA architectural reference cards (FastAPI routes/auth, SQLite WAL pragmas, asyncpg pools, Next.js server actions, Docker multi-stage).
- **Local Offline Fallback in Cascade Distiller (`src/context/cascade_distiller.py`)**:
  - Seamless fallback to local Ollama `qwen2.5-coder:7b` when offline or without Google API.
- **Observatory Telemetry Extensions (`src/hooks.py`)**:
  - Added live tracking of `confidence`, `complexity`, and `budget` to `/tmp/hermes-jit-live.json`.

## [0.2.0] - 2026-09-08

### Added
- **3-Tier Cascade Distillation Engine (`src/context/cascade_distiller.py`)**:
  - LLM Semantic Classifier (Gemini Flash with `thinkingBudget: 0`) delivering sub-1.2s extraction.
  - Verbatim protection of critical contracts (file paths, ports, error messages, export identifiers).
  - Elastic capsule assembler automatically scaling from 750 tokens up to 3,500 tokens based on task complexity.
- **Automated Project Profiler & Ingestion (`/jit init` / `src/init.py`)**:
  - Automatic language, framework, database, and test suite inspection.
  - Bidirectional sync to Obsidian SSOT (`~/Documents/Wojciech/projects/<name>.md`) and `.planning/STATE.md`.
  - Context7 and Hugging Face resource gap detection.
- **Real-Time CLI Telemetry Badges (`src/hooks.py`)**:
  - Direct stderr streaming of active scope, L0/L1 latencies, compilation duration, and capsule character count.
- **Comprehensive Benchmark Suite (`benchmarks/`)**:
  - EXP-005 local model evaluation on Apple Silicon M2 Pro.
  - Clean 1:1 refactoring duel between local Qwen-7B and cloud models on `retro-plumber-run`.
  - Distillation quality and speed comparison across local and cloud engines.

## [0.1.1] - 2026-09-07

### Added
- **EXP-005 Benchmark**: Real-time evaluation of local LLMs on Apple Silicon (M2 Pro 16 GB).
- Script `benchmarks/run_local_model_benchmark.py` evaluating Invariants I1, I3, I5 across:
  - `Qwen2.5-Coder-7B` (Ollama / Metal acceleration)
  - `LFM-2.5-1.2B` (LM Studio / MLX 8-bit)
  - `Mem-Agent` (HuggingFace / MLX 4-bit)
- Verified 100% epistemic correctness (3/3 PASS) for `Qwen2.5-Coder-7B` under JIT Context OS vs 0% (0/3 FAIL) under Naive Haystack, with 2.0x-3.0x inference speedup and ~60% prompt token reduction.

## [0.1.0] - 2026-08-31

### Added
- Initial public release of Hermes JIT Context OS & Borg Broker.
- L0 Hot-Path SQLite WAL overlay engine.
- L1 Scope Hysteresis filter.
- L2 Bounded Deep-Path Broker client.
- Invariants I1–I10 test suite and initial benchmarks (EXP-001..EXP-004).
