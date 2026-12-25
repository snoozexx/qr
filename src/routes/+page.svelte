<script lang="ts">
	import {
		ArrowRight,
		Download,
		Layers,
		Palette,
		QrCode,
		ShieldCheck
	} from '@lucide/svelte';

	const features = [
		{
			icon: Layers,
			title: 'Multi-Format Lengkap',
			description: 'Dukung URL, Plain Text, Wi-Fi (escaping spec aman), Email, dan WhatsApp.'
		},
		{
			icon: Palette,
			title: 'Warna & Logo Kustom',
			description: 'Atur warna modul/latar dengan cek kontras otomatis serta upload logo tengah.'
		},
		{
			icon: Download,
			title: 'Ekspor PNG & SVG HD',
			description: 'Unduh resolusi hingga 2048px PNG, vektor SVG tajam, atau copy ke clipboard.'
		},
		{
			icon: ShieldCheck,
			title: '100% Privasi Lokal',
			description: 'Semua QR dibuat langsung di browser tanpa kirim data atau password Wi-Fi ke server.'
		}
	];

	const steps = [
		{
			number: '01',
			title: 'Pilih Format Konten',
			description: 'Tentukan jenis data QR (URL, teks, Wi-Fi, email, atau nomor WhatsApp).'
		},
		{
			number: '02',
			title: 'Kustomisasi Tampilan',
			description: 'Sesuaikan preset warna, ukuran, margin, error correction, atau logo tengah.'
		},
		{
			number: '03',
			title: 'Unduh PNG / SVG',
			description: 'Simpan hasil QR code berkualitas tinggi atau salin langsung ke clipboard.'
		}
	];
</script>

<svelte:head>
	<title>QR Studio — Generator QR Code Cepat & Privat</title>
	<meta
		name="description"
		content="Buat QR code gratis tanpa watermark dan tanpa upload data ke server. Ekspor PNG HD dan SVG vektor langsung dari browser."
	/>
</svelte:head>

<div class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-20 sm:space-y-24">
	<!-- Hero Section -->
	<section class="grid lg:grid-cols-12 gap-12 items-center">
		<div class="lg:col-span-7 space-y-6 text-center lg:text-left">
			<div
				class="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium border border-border bg-secondary text-secondary-foreground"
			>
				<QrCode class="w-3.5 h-3.5 text-primary" />
				<span>Gratis • Tanpa Watermark • 100% Lokal</span>
			</div>

			<h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
				QR Code Generator <br class="hidden sm:block" />
				<span class="text-gradient">Cepat & Privat</span>
			</h1>

			<p class="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
				Alat pembuat QR code ringan tanpa login dan tanpa tracker. Kustomisasi warna, tambahkan
				logo, lalu ekspor ke PNG resolusi tinggi maupun SVG vektor langsung di browser.
			</p>

			<div class="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
				<a
					href="/generator"
					class="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-colors"
				>
					<QrCode class="w-4 h-4" />
					<span>Open Generator</span>
					<ArrowRight class="w-4 h-4" />
				</a>

				<a
					href="#features"
					class="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium border border-border bg-background hover:bg-muted text-foreground transition-colors"
				>
					<span>Lihat Fitur</span>
				</a>
			</div>
		</div>

		<!-- Clean Solid QR Preview Card Mockup -->
		<div class="lg:col-span-5 flex justify-center">
			<div class="w-full max-w-xs rounded-xl border border-border bg-card shadow-sm p-6 space-y-5">
				<div class="flex items-center justify-between text-xs text-muted-foreground">
					<span class="font-medium text-foreground">Preview QR</span>
					<span class="font-mono px-2 py-0.5 rounded bg-secondary text-secondary-foreground border border-border">
						SVG / PNG
					</span>
				</div>

				<div class="aspect-square rounded-lg bg-white p-5 border border-border flex items-center justify-center">
					<!-- Decorative static QR grid -->
					<svg
						viewBox="0 0 100 100"
						class="w-full h-full text-slate-900"
						fill="currentColor"
						aria-hidden="true"
					>
						<rect x="4" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="6" />
						<rect x="12" y="12" width="12" height="12" rx="1.5" />
						<rect x="68" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="6" />
						<rect x="76" y="12" width="12" height="12" rx="1.5" />
						<rect x="4" y="68" width="28" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="6" />
						<rect x="12" y="76" width="12" height="12" rx="1.5" />

						<rect x="42" y="8" width="7" height="7" />
						<rect x="52" y="8" width="7" height="7" />
						<rect x="42" y="20" width="7" height="7" />
						<rect x="52" y="28" width="7" height="7" />
						<rect x="8" y="42" width="7" height="7" />
						<rect x="20" y="42" width="7" height="7" />
						<rect x="12" y="52" width="7" height="7" />
						<rect x="28" y="52" width="7" height="7" />

						<rect x="42" y="42" width="16" height="16" rx="3" class="text-primary" />

						<rect x="68" y="42" width="7" height="7" />
						<rect x="80" y="42" width="7" height="7" />
						<rect x="89" y="52" width="7" height="7" />
						<rect x="68" y="56" width="7" height="7" />
						<rect x="42" y="68" width="7" height="7" />
						<rect x="52" y="76" width="7" height="7" />
						<rect x="42" y="88" width="7" height="7" />
						<rect x="68" y="72" width="10" height="10" />
						<rect x="82" y="76" width="10" height="10" />
						<rect x="68" y="88" width="14" height="7" />
					</svg>
				</div>

				<div class="flex flex-wrap gap-1.5">
					<span class="px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary">
						URL
					</span>
					<span class="px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
						Wi-Fi
					</span>
					<span class="px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
						WhatsApp
					</span>
					<span class="px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
						Email
					</span>
				</div>
			</div>
		</div>
	</section>

	<!-- Features Section -->
	<section id="features" class="scroll-mt-24 space-y-8">
		<div class="space-y-2 max-w-xl">
			<h2 class="text-2xl sm:text-3xl font-bold tracking-tight">Fitur Utama</h2>
			<p class="text-sm sm:text-base text-muted-foreground">
				Dirancang ringkas, cepat, dan aman untuk kebutuhan harian maupun cetak profesional.
			</p>
		</div>

		<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
			{#each features as feature (feature.title)}
				<article class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-5 space-y-3">
					<div class="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
						<feature.icon class="w-5 h-5" />
					</div>
					<h3 class="text-base font-semibold">{feature.title}</h3>
					<p class="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
				</article>
			{/each}
		</div>
	</section>

	<!-- How It Works Section -->
	<section id="how-it-works" class="scroll-mt-24 space-y-8">
		<div class="space-y-2 max-w-xl">
			<h2 class="text-2xl sm:text-3xl font-bold tracking-tight">Cara Pakai</h2>
			<p class="text-sm sm:text-base text-muted-foreground">
				Tiga langkah sederhana dari input data sampai QR siap dipakai.
			</p>
		</div>

		<div class="grid md:grid-cols-3 gap-4">
			{#each steps as step (step.number)}
				<div class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 space-y-3">
					<span class="text-3xl font-extrabold text-gradient">{step.number}</span>
					<h3 class="text-base font-semibold">{step.title}</h3>
					<p class="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Bottom CTA Card -->
	<section class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
		<div class="space-y-2 text-center md:text-left">
			<h2 class="text-2xl font-bold tracking-tight">Mulai Buat QR Code Sekarang</h2>
			<p class="text-sm sm:text-base text-muted-foreground">
				Gratis selamanya, tanpa akun, dan tanpa watermark.
			</p>
		</div>

		<a
			href="/generator"
			class="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-colors shrink-0"
		>
			<QrCode class="w-4 h-4" />
			<span>Open Generator</span>
			<ArrowRight class="w-4 h-4" />
		</a>
	</section>
</div>
