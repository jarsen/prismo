#!/usr/bin/env bun
import { Command, Options } from "@effect/cli"
import { BunContext, BunRuntime } from "@effect/platform-bun"
import { Console, Effect } from "effect"
import { getReadyTasks, checkBeadsInitialized } from "./beads.ts"
import { runOnce, runLoop } from "./loop.ts"

const statusCommand = Command.make("status", {}, () =>
  Effect.gen(function* () {
    const beadsOk = yield* checkBeadsInitialized
    if (!beadsOk) {
      yield* Console.error("Error: bd not initialized. Run 'bd init' first.")
      return
    }

    const tasks = yield* getReadyTasks.pipe(
      Effect.catchAll(() => Effect.succeed([]))
    )

    if (tasks.length === 0) {
      yield* Console.log("No ready tasks.")
      return
    }

    yield* Console.log(`Ready tasks (${tasks.length}):`)
    for (const task of tasks) {
      yield* Console.log(`  ${task.id} [P${task.priority}] ${task.title}`)
    }
  })
).pipe(Command.withDescription("Show ready tasks"))

const onceCommand = Command.make("once", {}, () =>
  runOnce.pipe(
    Effect.catchTag("BeadsNotInitializedError", () => Effect.void),
    Effect.catchTag("NoHarnessError", () => Effect.void),
    Effect.catchTag("NoReadyTasksError", () => Effect.void)
  )
).pipe(Command.withDescription("Run a single iteration"))

const iterationsOption = Options.integer("iterations").pipe(
  Options.withAlias("n"),
  Options.withDescription("Number of iterations to run"),
  Options.withDefault(Infinity)
)

const runCommand = Command.make("run", { iterations: iterationsOption }, (config) =>
  runLoop(config.iterations).pipe(
    Effect.catchTag("BeadsNotInitializedError", () => Effect.void),
    Effect.catchTag("NoHarnessError", () => Effect.void)
  )
).pipe(Command.withDescription("Run the autonomous loop"))

const mainCommand = Command.make("prismo").pipe(
  Command.withDescription("Autonomous loop orchestrator for AI coding agents"),
  Command.withSubcommands([statusCommand, onceCommand, runCommand])
)

const cli = Command.run(mainCommand, {
  name: "prismo",
  version: "0.1.0",
})

cli(process.argv).pipe(
  Effect.scoped,
  Effect.provide(BunContext.layer),
  BunRuntime.runMain
)
