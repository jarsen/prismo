import type { BeadsTask } from "./beads.ts"

const TEMPLATE = `You are working on task {{task_id}}: {{task_title}}

{{task_description}}

Instructions:
1. Complete this single task only
2. Run typecheck/tests if the project has them
3. Make a git commit when done
4. Output <prismo:done> when complete

Do not work on other tasks. Focus only on this one.`

export function renderPrompt(task: BeadsTask): string {
  return TEMPLATE.replace("{{task_id}}", task.id)
    .replace("{{task_title}}", task.title)
    .replace("{{task_description}}", task.description ?? "")
}
