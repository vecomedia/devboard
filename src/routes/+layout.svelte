<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<header class="border-b border-white/5 bg-[#121417]">
	<nav
		aria-label="Main navigation"
		class="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-3"
	>
		<a href={resolve('/overview')} class="text-sm font-semibold tracking-wide text-slate-100"
			>DevBoard</a
		>
		<div class="flex items-center gap-2 text-sm">
			<a
				href={resolve('/overview')}
				aria-current={page.url.pathname === '/overview' ? 'page' : undefined}
				class="rounded-lg px-3 py-2 transition-colors {page.url.pathname === '/overview'
					? 'bg-indigo-500/15 text-indigo-300'
					: 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}"
			>
				Tasks
			</a>
			<a
				href={resolve('/projects')}
				aria-current={page.url.pathname.startsWith('/projects') ? 'page' : undefined}
				class="rounded-lg px-3 py-2 transition-colors {page.url.pathname.startsWith('/projects')
					? 'bg-indigo-500/15 text-indigo-300'
					: 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}"
			>
				Projects
			</a>
		</div>
	</nav>
</header>
{@render children()}
