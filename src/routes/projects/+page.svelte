<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	import type { Project } from '$lib/schemas/project';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const statuses = ['Idea', 'Discovery', 'Planned', 'In Progress', 'Paused', 'Done'] as const;
	const projectTypes = ['Product', 'Learning', 'Content', 'Other'] as const;

	const statusStyles: Record<string, string> = {
		Idea: 'bg-violet-500/10 text-violet-300',
		Discovery: 'bg-sky-500/10 text-sky-300',
		Planned: 'bg-amber-500/10 text-amber-300',
		'In Progress': 'bg-indigo-500/10 text-indigo-300',
		Paused: 'bg-slate-500/10 text-slate-300',
		Done: 'bg-emerald-500/10 text-emerald-300'
	};

	const emptyDraft = () => ({
		name: '',
		type: 'Product',
		status: 'Idea',
		goal: '',
		problem: '',
		audience: '',
		mvpScope: '',
		successCriteria: '',
		documentationTopics: '',
		parentId: ''
	});

	const chatArcadeExample = {
		name: 'ChatArcade',
		type: 'Product',
		status: 'In Progress',
		goal: 'Build a Twitch Extension panel where viewers can play Rock Paper Scissors alongside chat.',
		problem:
			'Assumption: viewers need a clear, secure path between Twitch chat, the Extension panel, and the game service.',
		audience: 'Twitch viewers and broadcasters; developers building and maintaining the Extension.',
		mvpScope:
			'- Load the panel inside Twitch and receive Extension authorization\n- Verify the Extension JWT in the Game Service\n- Find matches for the authenticated viewer and channel\n- Submit moves in the panel and reveal both moves when the duel resolves',
		successCriteria:
			"- The panel works inside Twitch, not only in a standalone browser\n- Only authenticated participants can access their match\n- The opponent's move stays hidden until the duel is complete\n- Local testing uses HTTPS and keeps secrets on the backend",
		documentationTopics:
			'- Panel lifecycle and route setup\n- JWT trust boundary and identity sharing\n- Chat adapter and shared game flow\n- Privacy-safe duel state and viewer-scoped polling\n- Local HTTPS testing and setup'
	};

	let showForm = $state(false);
	let draft = $state(emptyDraft());

	let topLevelProjects = $derived(data.projects.filter((project) => !project.parentId));
	let subprojectCount = $derived(data.projects.filter((project) => project.parentId).length);

	function projectsFor(parentId: string): Project[] {
		return data.projects.filter((project) => project.parentId === parentId);
	}

	function formatDate(date: Date) {
		return new Date(date).toLocaleDateString('en', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	function useChatArcadeExample() {
		draft = { ...emptyDraft(), ...chatArcadeExample };
	}
</script>

<svelte:head>
	<title>Projects · DevBoard</title>
	<meta
		name="description"
		content="Capture project ideas, planning notes, success criteria, and subprojects."
	/>
</svelte:head>

<main class="min-h-screen bg-[#121417] font-sans text-slate-100">
	<div class="mx-auto max-w-6xl px-6 py-10">
		<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
			<div>
				<p class="mb-2 text-xs font-medium tracking-[0.18em] text-indigo-300 uppercase">
					Ideas to delivery
				</p>
				<h1 class="text-3xl font-semibold tracking-tight">Projects</h1>
				<p class="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
					Give each idea a clear problem, audience, first scope, and place to grow.
				</p>
			</div>
			<button
				type="button"
				class="rounded-full bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
				onclick={() => (showForm = !showForm)}
			>
				{showForm ? 'Close form' : '+ New project'}
			</button>
		</header>

		<div class="mb-8 grid grid-cols-2 gap-3 sm:max-w-md">
			<div class="rounded-2xl border border-white/5 bg-[#1B1F24] p-4">
				<p class="text-xs text-slate-500">Projects</p>
				<p class="mt-1 text-2xl font-semibold">{topLevelProjects.length}</p>
			</div>
			<div class="rounded-2xl border border-white/5 bg-[#1B1F24] p-4">
				<p class="text-xs text-slate-500">Subprojects</p>
				<p class="mt-1 text-2xl font-semibold">{subprojectCount}</p>
			</div>
		</div>

		{#if showForm}
			<section class="mb-8 rounded-2xl border border-white/5 bg-[#1B1F24] p-5 sm:p-7">
				<div class="mb-6 flex flex-wrap items-start justify-between gap-4">
					<div>
						<h2 class="text-lg font-semibold">Start a project</h2>
						<p class="mt-1 text-sm text-slate-400">
							Use a few planning prompts now; refine the details as the idea grows.
						</p>
					</div>
					<button
						type="button"
						class="rounded-lg border border-indigo-400/20 bg-indigo-400/5 px-3 py-2 text-xs font-medium text-indigo-200 transition-colors hover:bg-indigo-400/10"
						onclick={useChatArcadeExample}
					>
						Load ChatArcade example
					</button>
				</div>

				<form
					method="POST"
					action="?/createProject"
					use:enhance={() =>
						async ({ result, update }) => {
							await update();
							if (result.type === 'success') {
								showForm = false;
								draft = emptyDraft();
							}
						}}
					class="space-y-5"
				>
					<div class="grid gap-4 md:grid-cols-3">
						<label class="flex flex-col gap-1.5 md:col-span-1">
							<span class="text-xs font-medium text-slate-300">Project name *</span>
							<input
								name="name"
								bind:value={draft.name}
								required
								maxlength="120"
								placeholder="e.g. ChatArcade"
								class="rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							/>
							{#if form?.errors?.name}<span class="text-xs text-rose-400"
									>{form.errors.name[0]}</span
								>{/if}
						</label>

						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Type</span>
							<select
								name="type"
								bind:value={draft.type}
								class="rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:ring-indigo-400"
							>
								{#each projectTypes as type (type)}<option value={type}>{type}</option>{/each}
							</select>
						</label>

						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Status</span>
							<select
								name="status"
								bind:value={draft.status}
								class="rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:ring-indigo-400"
							>
								{#each statuses as status (status)}<option value={status}>{status}</option>{/each}
							</select>
						</label>

						<label class="flex flex-col gap-1.5 md:col-span-3">
							<span class="text-xs font-medium text-slate-300">Parent project</span>
							<select
								name="parentId"
								bind:value={draft.parentId}
								class="rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:ring-indigo-400"
							>
								<option value="">None — this is a top-level project</option>
								{#each topLevelProjects as project (project.id)}
									<option value={project.id}>{project.name}</option>
								{/each}
							</select>
							{#if form?.errors?.parentId}<span class="text-xs text-rose-400"
									>{form.errors.parentId[0]}</span
								>{/if}
						</label>
					</div>

					<div class="grid gap-4 md:grid-cols-2">
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Goal / vision</span>
							<textarea
								name="goal"
								bind:value={draft.goal}
								rows="3"
								maxlength="2000"
								placeholder="What should this project make possible?"
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Problem / opportunity</span>
							<textarea
								name="problem"
								bind:value={draft.problem}
								rows="3"
								maxlength="2000"
								placeholder="What need or opportunity is behind the idea?"
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Target audience</span>
							<textarea
								name="audience"
								bind:value={draft.audience}
								rows="2"
								maxlength="1000"
								placeholder="Who is this for?"
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">MVP scope / first milestone</span>
							<textarea
								name="mvpScope"
								bind:value={draft.mvpScope}
								rows="3"
								maxlength="3000"
								placeholder="What is the smallest useful first version?"
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Success criteria</span>
							<textarea
								name="successCriteria"
								bind:value={draft.successCriteria}
								rows="3"
								maxlength="2000"
								placeholder="How will you know the project is working?"
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
						<label class="flex flex-col gap-1.5">
							<span class="text-xs font-medium text-slate-300">Documentation &amp; blog topics</span
							>
							<textarea
								name="documentationTopics"
								bind:value={draft.documentationTopics}
								rows="3"
								maxlength="3000"
								placeholder="README updates, decisions to document, possible blog notes..."
								class="resize-y rounded-lg border border-white/10 bg-[#0F1114] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:ring-indigo-400"
							></textarea>
						</label>
					</div>

					{#if form?.errors && Object.values(form.errors).some((messages) => messages?.length)}
						<p role="alert" class="text-sm text-rose-400">
							Please check the highlighted fields and try again.
						</p>
					{/if}

					<div class="flex flex-wrap justify-end gap-3 border-t border-white/5 pt-4">
						<button
							type="button"
							class="rounded-lg px-4 py-2.5 text-sm text-slate-400 transition-colors hover:text-white"
							onclick={() => (showForm = false)}
						>
							Cancel
						</button>
						<button
							type="submit"
							class="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
						>
							Create project
						</button>
					</div>
				</form>
			</section>
		{/if}

		{#if topLevelProjects.length}
			<div class="space-y-4">
				{#each topLevelProjects as project (project.id)}
					<article class="rounded-2xl border border-white/5 bg-[#1B1F24] p-5 sm:p-6">
						<div class="mb-4 flex flex-wrap items-start justify-between gap-3">
							<div>
								<div class="mb-2 flex flex-wrap items-center gap-2">
									<span
										class="rounded-md bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300"
									>
										{project.type}
									</span>
									<span
										class="rounded-md px-2 py-1 text-[11px] font-medium {statusStyles[
											project.status
										]}"
									>
										{project.status}
									</span>
								</div>
								<h2 class="text-lg font-semibold">{project.name}</h2>
								<p class="mt-1 text-xs text-slate-600">Created {formatDate(project.createdAt)}</p>
							</div>
							{#if projectsFor(project.id).length}
								<span class="rounded-full bg-[#0F1114] px-3 py-1 text-xs text-slate-400">
									{projectsFor(project.id).length} subproject{projectsFor(project.id).length === 1
										? ''
										: 's'}
								</span>
							{/if}
						</div>

						{#if project.goal}
							<p class="mb-4 max-w-3xl text-sm leading-relaxed text-slate-300">{project.goal}</p>
						{/if}

						<div class="grid gap-4 border-t border-white/5 pt-4 sm:grid-cols-2">
							{#if project.problem}
								<div>
									<h3 class="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
										Problem / opportunity
									</h3>
									<p class="text-xs leading-relaxed whitespace-pre-line text-slate-400">
										{project.problem}
									</p>
								</div>
							{/if}
							{#if project.audience}
								<div>
									<h3 class="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
										Audience
									</h3>
									<p class="text-xs leading-relaxed whitespace-pre-line text-slate-400">
										{project.audience}
									</p>
								</div>
							{/if}
							{#if project.mvpScope}
								<div>
									<h3 class="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
										MVP / first milestone
									</h3>
									<p class="text-xs leading-relaxed whitespace-pre-line text-slate-400">
										{project.mvpScope}
									</p>
								</div>
							{/if}
							{#if project.successCriteria}
								<div>
									<h3 class="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
										Success criteria
									</h3>
									<p class="text-xs leading-relaxed whitespace-pre-line text-slate-400">
										{project.successCriteria}
									</p>
								</div>
							{/if}
							{#if project.documentationTopics}
								<div class="sm:col-span-2">
									<h3 class="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
										Documentation &amp; blog topics
									</h3>
									<p class="text-xs leading-relaxed whitespace-pre-line text-slate-400">
										{project.documentationTopics}
									</p>
								</div>
							{/if}
						</div>

						{#if projectsFor(project.id).length}
							<div class="mt-5 space-y-2 border-l border-indigo-400/20 pl-4">
								{#each projectsFor(project.id) as child (child.id)}
									<div class="rounded-xl bg-[#15181C] p-4">
										<div class="flex flex-wrap items-center gap-2">
											<h3 class="text-sm font-medium text-slate-200">{child.name}</h3>
											<span
												class="rounded-md px-2 py-0.5 text-[10px] font-medium {statusStyles[
													child.status
												]}"
											>
												{child.status}
											</span>
											<span class="text-[10px] text-slate-600">{child.type}</span>
										</div>
										{#if child.goal}
											<p class="mt-2 text-xs leading-relaxed text-slate-500">{child.goal}</p>
										{/if}
										{#if child.mvpScope}
											<p class="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-400">
												{child.mvpScope}
											</p>
										{/if}
										{#if child.successCriteria}
											<p class="mt-2 text-xs leading-relaxed text-slate-500">
												<span class="font-medium text-slate-400">Success criteria:</span>
												{child.successCriteria}
											</p>
										{/if}
										{#if child.documentationTopics}
											<p class="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-500">
												<span class="font-medium text-slate-400">Documentation:</span>
												{child.documentationTopics}
											</p>
										{/if}
									</div>
								{/each}
							</div>
						{/if}
					</article>
				{/each}
			</div>
		{:else}
			<section
				class="rounded-2xl border border-dashed border-white/10 bg-[#181B20] px-6 py-12 text-center"
			>
				<div
					class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300"
					aria-hidden="true"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="22"
						height="22"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.7"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path
							d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10l2 2h6.5A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"
						/>
						<path d="M8 12h8M8 16h5" />
					</svg>
				</div>
				<h2 class="text-base font-medium text-slate-200">A space for your next idea</h2>
				<p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
					Start with the problem and audience. Add scope, success checks, and documentation topics
					when you are ready.
				</p>
				<button
					type="button"
					class="mt-5 rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
					onclick={() => (showForm = true)}
				>
					Create your first project
				</button>
			</section>
		{/if}
	</div>
</main>
