# PRISMO

**Generated:** 2026-01-06  
**Commit:** 71135c4  
**Branch:** master

## OVERVIEW

CLI orchestrator that runs AI coding agents in an autonomous loop. Pulls tasks from `beads` (`bd`), spawns `claude` CLI to execute them, closes on completion.

## STRUCTURE

```
prismo/
├── src/
│   ├── index.ts      # CLI entry (@effect/cli): status, once, run commands
│   ├── loop.ts       # Core loop: runOnce, runLoop
│   ├── beads.ts      # bd CLI wrapper: tasks, status updates
│   ├── harness.ts    # claude CLI spawning, done signal detection
│   └── prompt.ts     # Task → prompt template
├── CLAUDE.md         # Bun-specific instructions (bundled by Claude)
└── .beads/           # Local task database (gitignored or synced)
```

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Add CLI command | `src/index.ts` | Use `Command.make` from @effect/cli |
| Change loop behavior | `src/loop.ts` | `runOnce` = single iteration, `runLoop` = continuous |
| Modify task selection | `src/beads.ts` | `getRobotPlan` uses `bv -robot-plan` |
| Change agent invocation | `src/harness.ts` | `spawnClaude` with `--permission-mode acceptEdits` |
| Modify prompt template | `src/prompt.ts` | Mustache-style `{{placeholders}}` |

## CONVENTIONS

- **Effect-ts everywhere**: All async via `Effect.gen`, errors as tagged unions
- **Bun runtime**: Use `Bun.$`, `Bun.write`, `Bun.file` - no Node APIs
- **External CLIs**: `bd` (beads) and `claude` are hard dependencies
- **Done signal**: Agent outputs `<prismo:done>` to indicate completion

## ANTI-PATTERNS

- Don't use Node.js APIs (`fs`, `child_process`) - use Bun equivalents
- Don't bypass Effect - no raw Promises or try/catch
- Don't suppress errors - use Effect's tagged error handling
- Don't work multiple tasks - one task per agent invocation

## DEPENDENCIES

| Tool | Purpose | Check |
|------|---------|-------|
| `bd` | Task management | `.beads/` dir exists |
| `bv` | Robot plan generation | `bv -robot-plan` |
| `claude` | AI agent execution | `which claude` |

## COMMANDS

```bash
bun run start          # Run CLI (shows help)
bun run typecheck      # Type check only (no emit)
prismo status          # Show ready tasks
prismo once            # Run single iteration  
prismo run             # Run continuous loop
prismo run -n 5        # Run 5 iterations max
```

## NOTES

- No tests exist yet - use `bun test` with colocated `*.test.ts` files
- No CI/CD - local development only
- `bv -robot-plan` returns JSON with `highest_impact` task selection
