import { Command } from "@effect/platform"
import { Effect } from "effect"

export interface RobotPlan {
  generated_at: string
  plan: {
    tracks: Array<{
      track_id: string
      items: Array<{
        id: string
        title: string
        priority: number
        status: string
        unblocks: string[] | null
      }>
      reason: string
    }>
    total_actionable: number
    total_blocked: number
    summary: {
      highest_impact: string
      impact_reason: string
      unblocks_count: number
    }
  }
}

export interface BeadsTask {
  id: string
  title: string
  description: string
  priority: number
  status: string
  type: string
}

export const checkBeadsInitialized = Effect.gen(function* () {
  const result = yield* Command.make("test", "-d", ".beads").pipe(
    Command.exitCode
  )
  return result === 0
})

export const getRobotPlan = Effect.gen(function* () {
  const output = yield* Command.make("bv", "-robot-plan").pipe(Command.string)
  return JSON.parse(output) as RobotPlan
})

export const getTask = (id: string) =>
  Effect.gen(function* () {
    const output = yield* Command.make("bd", "list", "--id", id, "--json").pipe(
      Command.string
    )
    const tasks = JSON.parse(output) as BeadsTask[]
    return tasks[0]
  })

export const getReadyTasks = Effect.gen(function* () {
  const output = yield* Command.make("bd", "ready", "--json").pipe(
    Command.string
  )
  return JSON.parse(output) as BeadsTask[]
})

export const markInProgress = (id: string) =>
  Command.make("bd", "update", id, "--status", "in_progress").pipe(
    Command.exitCode
  )

export const closeTask = (id: string, reason: string) =>
  Command.make("bd", "close", id, "--reason", reason).pipe(Command.exitCode)
