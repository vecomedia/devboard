<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import TaskForm from '$lib/components/TaskForm.svelte';
	import { Pencil, Plus, X } from '@lucide/svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const STATUSES = ['Todo', 'In Progress', 'Done'] as const;
	const CATEGORIES = ['Refactoring', 'Organisation'] as const;
	let draggedTaskId = $state<string | null>(null);
	let dragOverStatus = $state<string | null>(null);
	const categoryStyle: Record<string, string> = {
		Refactoring: 'bg-amber-500/10 text-amber-400',
		Programming: 'bg-blue-500/10 text-blue-400',
		Organisation: 'bg-violet-500/10 text-violet-400'
	};

	const priorityStyle: Record<string, string> = {
		High: 'text-rose-400',
		Mid: 'text-slate-400',
		Low: 'text-slate-500'
	};

	const statusDot: Record<string, string> = {
		Todo: 'bg-slate-500',
		'In Progress': 'bg-indigo-400',
		Done: 'bg-emerald-400'
	};

	let activeCategory = $state<string>('All categories');

	let showModal = $state(false);
	let editingTask = $state<(typeof data.tasks)[number] | null>(null);

	function openEditModal(task: (typeof data.tasks)[number]) {
		editingTask = task;
		showModal = true;
	}

	function closeModal() {
		showModal = false;
		editingTask = null;
	}

	let filteredTasks = $derived(
		activeCategory === 'All categories'
			? data.tasks
			: data.tasks.filter((t) => t.category === activeCategory)
	);

	let tasksByStatus = $derived(
		Object.fromEntries(
			STATUSES.map((status) => [status, filteredTasks.filter((t) => t.status === status)])
		)
	);

	let counts = $derived(
		Object.fromEntries(
			STATUSES.map((status) => [status, filteredTasks.filter((t) => t.status === status).length])
		)
	);

	function pct(count: number) {
		return filteredTasks.length ? Math.round((count / filteredTasks.length) * 100) : 0;
	}

	function handleDragStart(taskId: string) {
		draggedTaskId = taskId;
	}

	function handleDragEnd() {
		draggedTaskId = null;
		dragOverStatus = null;
	}

	function handleDragOver(status: string, event: DragEvent) {
		event.preventDefault();
		dragOverStatus = status;
	}

	async function handleDrop(status: string, event: DragEvent) {
		event.preventDefault();

		if (!draggedTaskId) return;

		const taskId = draggedTaskId;

		draggedTaskId = null;
		dragOverStatus = null;

		const formData = new FormData();
		formData.append('id', taskId);
		formData.append('status', status);

		await fetch('?/moveTask', {
			method: 'POST',
			body: formData
		});

		// Reload data from the server
		location.reload();
	}
</script>

<main class="min-h-screen bg-[#121417] font-sans text-slate-100">
	<div class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
		<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
			<div>
				<p class="mb-2 text-xs font-medium tracking-[0.18em] text-indigo-300 uppercase">
					Work management
				</p>
				<h1 class="text-3xl font-semibold tracking-tight text-slate-100">Task board</h1>
				<p class="mt-2 text-base text-slate-400">Track progress across your board.</p>
			</div>
			<button
				type="button"
				class="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
				onclick={() => (showModal = true)}
			>
				<Plus size={18} aria-hidden="true" />
				New task
			</button>
		</header>

		<section class="mb-8" aria-labelledby="progress-heading">
			<h2 id="progress-heading" class="mb-3 text-lg font-semibold text-slate-200">
				Progress summary
			</h2>
			<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
				{#each STATUSES as status (status)}
					<div class="rounded-2xl border border-white/5 bg-[#1B1F24] p-4">
						<span class="mb-2 inline-flex items-center gap-2 text-sm text-slate-300">
							<span class="h-1.5 w-1.5 rounded-full {statusDot[status]}"></span>
							{status}
						</span>
						<div class="text-2xl font-semibold text-slate-100">{counts[status]}</div>
						<div class="mt-0.5 text-sm text-slate-400">{pct(counts[status])}% of total</div>
					</div>
				{/each}
			</div>
		</section>

		<section class="mb-6" aria-label="Filter tasks by category">
			<p class="mb-2 text-sm font-medium text-slate-300">Filter by category</p>
			<div class="flex flex-wrap items-center gap-2">
				<button
					type="button"
					aria-pressed={activeCategory === 'All categories'}
					class="rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 {activeCategory ===
					'All categories'
						? 'bg-indigo-500 text-white'
						: 'bg-[#1B1F24] text-slate-300 hover:bg-[#242931] hover:text-white'}"
					onclick={() => (activeCategory = 'All categories')}
				>
					All categories
				</button>
				{#each CATEGORIES as cat (cat)}
					<button
						type="button"
						aria-pressed={activeCategory === cat}
						class="rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 {activeCategory ===
						cat
							? 'bg-indigo-500 text-white'
							: 'bg-[#1B1F24] text-slate-300 hover:bg-[#242931] hover:text-white'}"
						onclick={() => (activeCategory = cat)}
					>
						{cat}
					</button>
				{/each}
			</div>
		</section>

		<section class="grid grid-cols-1 gap-4 lg:grid-cols-3" aria-label="Task board">
			{#each STATUSES as status (status)}
				<section
					aria-labelledby="status-{status.replace(' ', '-')}"
					class="rounded-2xl border border-white/5 bg-[#181B20] p-3 transition-all
						{dragOverStatus === status ? 'bg-indigo-500/5 ring-2 ring-indigo-500/50' : ''}"
					ondragover={(event) => handleDragOver(status, event)}
					ondragleave={() => (dragOverStatus = null)}
					ondrop={(event) => handleDrop(status, event)}
				>
					<div class="mb-3 flex items-center justify-between px-1">
						<h2
							id="status-{status.replace(' ', '-')}"
							class="inline-flex items-center gap-2 text-base font-semibold text-slate-200"
						>
							<span class="h-2 w-2 rounded-full {statusDot[status]}"></span>
							{status}
						</h2>
						<span class="rounded-full bg-[#0F1114] px-2.5 py-1 text-sm text-slate-300">
							{tasksByStatus[status].length}
						</span>
					</div>

					<div class="flex flex-col gap-3">
						{#each tasksByStatus[status] as task (task.id)}
							<article
								draggable="true"
								ondragstart={() => handleDragStart(task.id)}
								ondragend={handleDragEnd}
								class="cursor-grab rounded-xl border border-white/5 bg-[#1F232A] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-all hover:bg-[#242931] hover:shadow-[0_2px_8px_rgba(0,0,0,0.5)] active:cursor-grabbing"
							>
								<div class="mb-3 flex items-center justify-between gap-2">
									<span
										class="rounded-md px-2 py-1 text-sm font-medium {categoryStyle[task.category]}"
									>
										{task.category}
									</span>
									<span class="text-sm font-medium {priorityStyle[task.priority]}"
										>{task.priority} priority</span
									>
								</div>

								<h3 class="mb-1 text-base leading-snug font-semibold text-slate-100">
									{task.title}
								</h3>

								{#if task.description}
									<p class="mb-3 text-sm leading-relaxed whitespace-pre-line text-slate-300">
										{task.description}
									</p>
								{/if}
								<div class="mb-2 flex justify-end">
									<button
										type="button"
										class="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
										aria-label="Edit {task.title}"
										title="Edit task"
										onclick={(e) => {
											e.stopPropagation();
											openEditModal(task);
										}}
									>
										<Pencil size={16} aria-hidden="true" />
									</button>
								</div>
								<div
									class="flex items-center justify-between border-t border-white/5 pt-2 text-xs text-slate-400"
								>
									<span>{task.status}</span>
									<time>{new Date(task.createdAt).toISOString().slice(0, 10)}</time>
								</div>
							</article>
						{:else}
							<p
								class="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-400"
							>
								No tasks in this column.
							</p>
						{/each}
					</div>
				</section>
			{/each}
		</section>
		{#if showModal}
			<div
				role="presentation"
				class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
				onclick={closeModal}
			>
				<div
					role="presentation"
					class="bg-board-card border-board-border w-full max-w-md rounded-xl border p-6 font-sans"
					onclick={(e) => e.stopPropagation()}
				>
					<div class="mb-5 flex items-center justify-between">
						<h2 class="text-lg font-semibold text-white">
							{editingTask ? 'Edit task' : 'New task'}
						</h2>
						<button
							type="button"
							class="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
							aria-label="Close dialog"
							onclick={closeModal}><X size={18} aria-hidden="true" /></button
						>
					</div>

					<TaskForm {form} task={editingTask} onSuccess={closeModal} onCancel={closeModal} />
				</div>
			</div>
		{/if}
	</div>
</main>
