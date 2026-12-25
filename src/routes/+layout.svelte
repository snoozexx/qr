<script lang="ts">
	import '../app.css';
	import Navbar from '../lib/components/Navbar.svelte';
	import Footer from '../lib/components/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>QR Studio — Snoozex</title>
	<meta
		name="description"
		content="QR Code Generator gratis, cepat, dan 100% lokal di browser. Ekspor PNG & SVG HD dengan warna dan logo kustom."
	/>
	<link rel="icon" type="image/webp" href="/logo.webp" />
	<link rel="apple-touch-icon" href="/logo.webp" />
</svelte:head>

<div class="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
	<Navbar />

	<main class="flex-1 flex flex-col">
		{@render children()}
	</main>

	<Footer />
</div>
