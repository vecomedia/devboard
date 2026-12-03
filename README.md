# DevBoard

A simple task board built with **SvelteKit** and **Zod**, used to track development tasks (refactoring, programming, organizing) across the stages Todo → In Progress → Review → Done.

## Stack

- [SvelteKit](https://kit.svelte.dev/) (Svelte 5, runes mode)
- [Zod](https://zod.dev/) for schema definition and runtime validation
- TypeScript

## Project structure

```
src/
├── lib/
│   ├── schemas/
│   │   ├── project.ts      # Project planning schema & inferred types
│   │   └── task.ts         # Task schemas & inferred types
│   └── server/
│       ├── projects.ts     # Project persistence
│       └── tasks.ts        # Task persistence
└── routes/
    ├── +page.svelte         # Task board / new task form
    ├── +page.server.ts      # Form action for creating tasks
    ├── projects/
    │   ├── +page.svelte     # Project planning and subprojects
    │   └── +page.server.ts  # Loads and creates projects
    └── overview/
        ├── +page.svelte     # Read-only list of persisted tasks
        └── +page.server.ts  # Loads tasks for the overview page
```

## Data model

Tasks are defined as a Zod schema, with the TypeScript type derived via `z.infer` so the shape only egsists in one place:

```ts
// src/lib/schemas/task.ts
export const TaskCategory = z.enum(['Refactoring', 'Programming', 'Organisation']);
export const TaskPriority = z.enum(['Low', 'Mid', 'High']);
export const TaskStatus = z.enum(['Todo', 'In Progress', 'Review', 'Done']);

export const TaskSchema = z.object({
	id: z.string().uuid(),
	title: z.string().min(1),
	description: z.string().optional().default(''),
	category: TaskCategory,
	priority: TaskPriority,
	status: TaskStatus,
	createdAt: z.coerce.date()
});

export type Task = z.infer<typeof TaskSchema>;
```

`id` and `createdAt` are server-generated, not user-supplied. A separate schema handles form input:

```ts
export const NewTaskSchema = TaskSchema.omit({ id: true, createdAt: true });
export type NewTaskInput = z.infer<typeof NewTaskSchema>;
```

## Creating a task

The "New task" form submits to a SvelteKit form action, which validates the raw `FormData` against `NewTaskSchema` before persisting it:

- **`src/routes/+page.server.ts`** — parses `FormData`, runs `NewTaskSchema.safeParse`, returns field errors via `fail(400, ...)` on failure, otherwise generates `id`/`createdAt` and calls `createTask(...)`.
- **`src/routes/+page.svelte`** — the form itself, progressively enhanced with `use:enhance`, displaying validation errors inline.

## Viewing tasks

The `/overview` route loads all persisted tasks and renders them in a list:

- **`src/routes/overview/+page.server.ts`** — calls `getTasks()` in its `load` function.
- **`src/routes/overview/+page.svelte`** — renders each task's category, priority, title, description, status, and creation date.

## Project planning

The `/projects` view captures a project's goal, problem, audience, MVP scope,
success criteria, and documentation/blog topics. Projects can be grouped under
a parent project as subprojects. The ChatArcade example button pre-fills the
form with planning prompts inspired by its README and blog-series plan; it does
not add sample data unless the form is submitted.

Projects are validated with `src/lib/schemas/project.ts` and loaded or created
through `src/lib/server/projects.ts`.

## Persistence

Tasks and projects are stored in `static/tasks.json` and
`static/projects.json`. This local JSON-file approach survives dev server
restarts in the workspace but is not suitable for concurrent or multi-instance
production use. Replace it with a database (for example SQLite via
`better-sqlite3` or Drizzle) before deploying a multi-user instance.

## Notes on Svelte 5 / runes mode

This project uses Svelte 5 runes mode, so:

- Props are declared with `$props()`, not `export let`.
- After adding or renaming `+page.server.ts` files, run `npx svelte-kit sync` (or restart the dev server) to regenerate `./$types` if your editor reports missing exports like `PageData` or `ActionData`.

## Roadmap / open items

- [ ] Add UI
- [ ] Replace in-memory store with persistent storage
- [ ] Group tasks by status on the board (Todo / In Progress / Review / Done columns)
- [ ] Task editing and deletion
- [ ] Drag-and-drop status updates
- [ ] Consider [`sveltekit-superforms`](https://superforms.rocks/) to reduce form boilerplate as the form grows
