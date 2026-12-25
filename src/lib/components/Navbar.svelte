<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { ArrowUpRight, Moon, QrCode, Sun } from '@lucide/svelte';

	let isDark = $state(true);

	const pathname = $derived(page.url.pathname);
	const isHome = $derived(pathname === '/');
	const isGenerator = $derived(pathname === '/generator' || pathname === '/generator/');

	onMount(() => {
		isDark = document.documentElement.classList.contains('dark');
	});

	function toggleTheme() {
		const next = isDark ? 'light' : 'dark';
		isDark = next === 'dark';
		document.documentElement.classList.toggle('dark', isDark);
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Ignore storage errors
		}
	}
</script>

<header class="sticky top-0 z-50 border-b border-border bg-background/95">
	<nav
		aria-label="Navigasi utama"
		class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4"
	>
		<!-- Left: Brand -->
		<a
			href="/"
			class="inline-flex items-center gap-2.5 text-foreground hover:opacity-90 transition-opacity shrink-0"
			aria-label="QR Studio Home"
		>
			<span class="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
				<QrCode class="w-4 h-4" />
			</span>
			<span class="font-bold tracking-tight text-base">
				RF<span class="text-primary">.</span>
				<span class="hidden sm:inline font-medium text-muted-foreground ml-1">QR Studio</span>
			</span>
		</a>

		<!-- Center: Route Links -->
		<div class="hidden md:flex items-center gap-1 text-sm font-medium">
			<a
				href="/"
				aria-current={isHome ? 'page' : undefined}
				class="px-3 py-1.5 rounded-lg transition-colors {isHome
					? 'bg-secondary text-foreground font-semibold'
					: 'text-muted-foreground hover:text-foreground hover:bg-muted'}"
			>
				Home
			</a>
			<a
				href="/#features"
				class="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
			>
				Fitur
			</a>
			<a
				href="/#how-it-works"
				class="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
			>
				Cara Pakai
			</a>
			<a
				href="https://snoozex.my.id"
				class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
			>
				<span>Portfolio</span>
				<ArrowUpRight class="w-3.5 h-3.5 opacity-70" />
			</a>
		</div>

		<!-- Right: Open Generator CTA + Theme Toggle -->
		<div class="flex items-center gap-2 shrink-0">
			<a
				href="/generator"
				aria-current={isGenerator ? 'page' : undefined}
				class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm {isGenerator
					? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
					: 'bg-primary text-primary-foreground hover:bg-primary/90'}"
			>
				<QrCode class="w-4 h-4" />
				<span class="hidden sm:inline">Open Generator</span>
				<span class="sm:hidden">Generator</span>
			</a>

			<button
				type="button"
				onclick={toggleTheme}
				aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
				class="w-9 h-9 rounded-lg border border-border bg-background hover:bg-muted text-foreground flex items-center justify-center transition-colors cursor-pointer"
			>
				{#if isDark}
					<Sun class="w-4 h-4" />
				{:else}
					<Moon class="w-4 h-4" />
				{/if}
			</button>
		</div>
	</nav>
</header>
