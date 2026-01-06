import { Command } from "@effect/platform"
import { Effect, Stream } from "effect"

export const DONE_SIGNAL = "<prismo:done>"

export const checkClaudeInstalled = Effect.gen(function* () {
  const result = yield* Command.make("which", "claude").pipe(Command.exitCode)
  return result === 0
})

export const spawnClaude = (prompt: string) =>
  Effect.gen(function* () {
    const command = Command.make(
      "claude",
      "--permission-mode",
      "acceptEdits",
      "-p",
      prompt
    ).pipe(Command.stderr("inherit"))

    const process = yield* Command.start(command)

    const chunks: string[] = []

    yield* process.stdout.pipe(
      Stream.decodeText(),
      Stream.runForEach((chunk) =>
        Effect.sync(() => {
          chunks.push(chunk)
          Bun.write(Bun.stdout, chunk)
        })
      )
    )

    const exitCode = yield* process.exitCode

    const output = chunks.join("")
    const completed = output.includes(DONE_SIGNAL)

    return {
      exitCode,
      output,
      completed,
    }
  })
