import { Effect, Console } from "effect"
import {
  checkBeadsInitialized,
  getRobotPlan,
  getTask,
  markInProgress,
  closeTask,
} from "./beads.ts"
import { checkClaudeInstalled, spawnClaude } from "./harness.ts"
import { renderPrompt } from "./prompt.ts"

export class BeadsNotInitializedError {
  readonly _tag = "BeadsNotInitializedError"
}

export class NoHarnessError {
  readonly _tag = "NoHarnessError"
}

export class NoReadyTasksError {
  readonly _tag = "NoReadyTasksError"
}

export const runOnce = Effect.gen(function* () {
  const beadsOk = yield* checkBeadsInitialized
  if (!beadsOk) {
    yield* Console.error("Error: bd not initialized. Run 'bd init' first.")
    return yield* Effect.fail(new BeadsNotInitializedError())
  }

  const claudeOk = yield* checkClaudeInstalled
  if (!claudeOk) {
    yield* Console.error("Error: No harness found. Install claude CLI.")
    return yield* Effect.fail(new NoHarnessError())
  }

  const plan = yield* getRobotPlan

  if (plan.plan.total_actionable === 0) {
    yield* Console.log("No ready tasks. Exiting.")
    return yield* Effect.fail(new NoReadyTasksError())
  }

  const taskId = plan.plan.summary.highest_impact
  yield* Console.log(`Selected task: ${taskId}`)

  const task = yield* getTask(taskId)
  if (!task) {
    yield* Console.error(`Error: Task ${taskId} not found.`)
    return yield* Effect.fail(new NoReadyTasksError())
  }
  yield* Console.log(`Task: ${task.title}`)

  yield* markInProgress(taskId)
  yield* Console.log(`Marked ${taskId} in_progress`)

  const prompt = renderPrompt(task)
  yield* Console.log(`\nSpawning claude...\n`)

  const result = yield* spawnClaude(prompt)

  if (result.completed) {
    yield* closeTask(taskId, "Completed via prismo")
    yield* Console.log(`\nClosed ${taskId}`)
  } else {
    yield* closeTask(taskId, `Completed via prismo (exit code: ${result.exitCode})`)
    yield* Console.log(`\nClosed ${taskId} (no done signal detected)`)
  }

  return { taskId, completed: result.completed }
})

export const runLoop = (iterations: number) =>
  Effect.gen(function* () {
    let remaining = iterations
    let completed = 0

    while (remaining > 0) {
      const result = yield* runOnce.pipe(
        Effect.catchTag("NoReadyTasksError", () => Effect.succeed(null))
      )

      if (result === null) {
        yield* Console.log(`\nCompleted ${completed} tasks. No more ready tasks.`)
        break
      }

      completed++
      remaining--

      if (remaining > 0) {
        yield* Console.log(`\n--- Iteration ${completed} complete. ${remaining} remaining. ---\n`)
      }
    }

    yield* Console.log(`\nLoop finished. ${completed} tasks completed.`)
  })
