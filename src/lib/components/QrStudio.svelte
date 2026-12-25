<script lang="ts">
	import { onMount } from 'svelte';
	import {
		AlertTriangle,
		Check,
		Copy,
		Download,
		FileCode2,
		FileText,
		History,
		ImagePlus,
		Link2,
		Mail,
		MessageCircle,
		QrCode,
		Trash2,
		Wifi,
		X
	} from '@lucide/svelte';
	import { buildQrPayload } from '../qr-format.ts';
	import { checkQrContrast } from '../qr-contrast.ts';
	import {
		copyQrPngToClipboard,
		downloadQrPng,
		downloadQrSvg,
		renderQrToCanvas
	} from '../qr-render.ts';
	import { clearHistory, loadHistory, saveHistoryItem } from '../history.ts';
	import type {
		EmailForm,
		QrErrorCorrectionLevel,
		QrHistoryItem,
		QrInputType,
		QrRenderConfig,
		TextForm,
		UrlForm,
		WhatsappForm,
		WifiForm
	} from '../types.ts';

	const tabs: { id: QrInputType; label: string; icon: typeof Link2 }[] = [
		{ id: 'url', label: 'URL', icon: Link2 },
		{ id: 'text', label: 'Text', icon: FileText },
		{ id: 'wifi', label: 'Wi-Fi', icon: Wifi },
		{ id: 'email', label: 'Email', icon: Mail },
		{ id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle }
	];

	const colorPresets = [
		{ name: 'Classic', fg: '#0f172a', bg: '#ffffff' },
		{ name: 'Blue', fg: '#1d4ed8', bg: '#eff6ff' },
		{ name: 'Slate Dark', fg: '#ffffff', bg: '#0f172a' },
		{ name: 'Emerald', fg: '#065f46', bg: '#ecfdf5' },
		{ name: 'Rose', fg: '#9f1239', bg: '#fff1f2' }
	];

	let activeType = $state<QrInputType>('url');

	let urlForm = $state<UrlForm>({ url: 'https://snoozex.my.id' });
	let textForm = $state<TextForm>({ text: '' });
	let wifiForm = $state<WifiForm>({
		ssid: '',
		password: '',
		encryption: 'WPA',
		hidden: false
	});
	let emailForm = $state<EmailForm>({ to: '', subject: '', body: '' });
	let whatsappForm = $state<WhatsappForm>({ phone: '', message: '' });

	let size = $state(1024);
	let margin = $state(2);
	let fgColor = $state('#0f172a');
	let bgColor = $state('#ffffff');
	let ecc = $state<QrErrorCorrectionLevel>('M');
	let logoDataUrl = $state<string | null>(null);
	let logoError = $state<string | null>(null);

	let canvasEl: HTMLCanvasElement | undefined = $state();
	let renderError = $state<string | null>(null);
	let statusFeedback = $state<string | null>(null);
	let feedbackTimer: ReturnType<typeof setTimeout> | null = null;
	let historyItems = $state<QrHistoryItem[]>([]);

	const payloadResult = $derived(
		buildQrPayload(activeType, {
			url: urlForm,
			text: textForm,
			wifi: wifiForm,
			email: emailForm,
			whatsapp: whatsappForm
		})
	);

	const effectiveEcc = $derived<QrErrorCorrectionLevel>(logoDataUrl ? 'H' : ecc);
	const contrastCheck = $derived(checkQrContrast(fgColor, bgColor));

	const renderConfig = $derived<QrRenderConfig>({
		size,
		margin,
		fgColor,
		bgColor,
		ecc,
		logoDataUrl
	});

	onMount(() => {
		historyItems = loadHistory();
	});

	$effect(() => {
		const payload = payloadResult.payload;
		const config = renderConfig;
		const canvas = canvasEl;

		if (!canvas || !payload) {
			renderError = null;
			return;
		}

		let cancelled = false;
		renderQrToCanvas(canvas, payload, config, 320)
			.then(() => {
				if (!cancelled) renderError = null;
			})
			.catch((err) => {
				if (!cancelled) {
					renderError = err instanceof Error ? err.message : 'Gagal membuat QR code';
				}
			});

		return () => {
			cancelled = true;
		};
	});

	function showFeedback(message: string) {
		statusFeedback = message;
		if (feedbackTimer) clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => {
			statusFeedback = null;
		}, 2400);
	}

	function recordHistory() {
		if (!payloadResult.payload) return;
		historyItems = saveHistoryItem({
			type: activeType,
			label: payloadResult.label,
			payload: payloadResult.payload,
			fgColor,
			bgColor
		});
	}

	function applyHistoryItem(item: QrHistoryItem) {
		fgColor = item.fgColor;
		bgColor = item.bgColor;
		if (item.type === 'url') {
			activeType = 'url';
			urlForm.url = item.payload;
		} else {
			activeType = 'text';
			textForm.text = item.payload;
		}
		showFeedback('QR dari riwayat dimuat');
	}

	function handleClearHistory() {
		clearHistory();
		historyItems = [];
	}

	function handleLogoUpload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		logoError = null;
		if (!file) return;

		if (!file.type.startsWith('image/')) {
			logoError = 'File harus berupa gambar (PNG, JPG, WebP, atau SVG).';
			input.value = '';
			return;
		}

		if (file.size > 2 * 1024 * 1024) {
			logoError = 'Ukuran logo maksimal 2 MB.';
			input.value = '';
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') {
				logoDataUrl = reader.result;
			}
		};
		reader.onerror = () => {
			logoError = 'Gagal membaca file logo.';
		};
		reader.readAsDataURL(file);
		input.value = '';
	}

	async function handleDownloadPng() {
		if (!payloadResult.payload) return;
		try {
			await downloadQrPng(payloadResult.payload, renderConfig);
			recordHistory();
			showFeedback('PNG berhasil diunduh');
		} catch (err) {
			renderError = err instanceof Error ? err.message : 'Gagal mengunduh PNG';
		}
	}

	async function handleDownloadSvg() {
		if (!payloadResult.payload) return;
		try {
			await downloadQrSvg(payloadResult.payload, renderConfig);
			recordHistory();
			showFeedback('SVG berhasil diunduh');
		} catch (err) {
			renderError = err instanceof Error ? err.message : 'Gagal mengunduh SVG';
		}
	}

	async function handleCopyImage() {
		if (!payloadResult.payload) return;
		try {
			await copyQrPngToClipboard(payloadResult.payload, renderConfig);
			recordHistory();
			showFeedback('QR disalin ke clipboard');
		} catch (err) {
			showFeedback(
				err instanceof Error ? err.message : 'Clipboard tidak didukung di browser ini'
			);
		}
	}

	const inputClass =
		'w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition-shadow';
	const labelClass = 'block text-sm font-medium text-foreground mb-1.5';
</script>

<div class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
	<!-- Header -->
	<div class="space-y-2">
		<div
			class="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground border border-border"
		>
			<QrCode class="w-3.5 h-3.5 text-primary" />
			<span>100% Client-Side</span>
		</div>
		<h1 class="text-3xl sm:text-4xl font-bold tracking-tight">QR Code Generator</h1>
		<p class="text-sm sm:text-base text-muted-foreground max-w-2xl">
			Buat QR code kustom untuk tautan, teks, Wi-Fi, email, atau WhatsApp dan unduh langsung dalam
			format PNG HD maupun SVG vektor.
		</p>
	</div>

	<div class="grid lg:grid-cols-12 gap-6 items-start">
		<!-- Left Column: Controls -->
		<div class="lg:col-span-7 space-y-6">
			<!-- Content Input Card -->
			<section class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-5 sm:p-6 space-y-5">
				<div class="space-y-3">
					<h2 class="text-base font-semibold">1. Konten QR Code</h2>

					<!-- Format Tabs -->
					<div
						role="tablist"
						aria-label="Jenis konten QR code"
						class="grid grid-cols-3 sm:grid-cols-5 gap-2"
					>
						{#each tabs as tab (tab.id)}
							<button
								type="button"
								role="tab"
								aria-selected={activeType === tab.id}
								onclick={() => (activeType = tab.id)}
								class="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer {activeType ===
								tab.id
									? 'bg-primary text-primary-foreground border-primary shadow-sm'
									: 'bg-background text-muted-foreground border-border hover:bg-muted hover:text-foreground'}"
							>
								<tab.icon class="w-3.5 h-3.5" />
								<span>{tab.label}</span>
							</button>
						{/each}
					</div>
				</div>

				<!-- Contextual Form -->
				<div class="pt-1 space-y-4">
					{#if activeType === 'url'}
						<div>
							<label for="qr-url" class={labelClass}>Alamat URL / Website</label>
							<input
								id="qr-url"
								type="url"
								bind:value={urlForm.url}
								placeholder="https://snoozex.my.id"
								class={inputClass}
							/>
							<p class="text-xs text-muted-foreground mt-1.5">
								Protokol <code>https://</code> akan ditambahkan otomatis jika belum diisi.
							</p>
						</div>
					{:else if activeType === 'text'}
						<div>
							<label for="qr-text" class={labelClass}>Isi Teks</label>
							<textarea
								id="qr-text"
								rows="4"
								bind:value={textForm.text}
								placeholder="Tulis catatan, kode promo, atau pesan singkat..."
								class={inputClass}
							></textarea>
						</div>
					{:else if activeType === 'wifi'}
						<div class="grid sm:grid-cols-2 gap-4">
							<div>
								<label for="wifi-ssid" class={labelClass}>Nama Jaringan (SSID)</label>
								<input
									id="wifi-ssid"
									type="text"
									bind:value={wifiForm.ssid}
									placeholder="Nama Wi-Fi"
									class={inputClass}
								/>
							</div>
							<div>
								<label for="wifi-enc" class={labelClass}>Enkripsi</label>
								<select id="wifi-enc" bind:value={wifiForm.encryption} class={inputClass}>
									<option value="WPA">WPA / WPA2 / WPA3</option>
									<option value="WEP">WEP</option>
									<option value="nopass">Tanpa Password</option>
								</select>
							</div>
						</div>

						{#if wifiForm.encryption !== 'nopass'}
							<div>
								<label for="wifi-pass" class={labelClass}>Password Wi-Fi</label>
								<input
									id="wifi-pass"
									type="text"
									bind:value={wifiForm.password}
									placeholder="Password jaringan (diproses lokal)"
									class={inputClass}
								/>
							</div>
						{/if}

						<label class="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
							<input
								type="checkbox"
								bind:checked={wifiForm.hidden}
								class="rounded border-border accent-primary w-4 h-4"
							/>
							<span>Jaringan tersembunyi (Hidden SSID)</span>
						</label>
					{:else if activeType === 'email'}
						<div>
							<label for="email-to" class={labelClass}>Alamat Email Tujuan</label>
							<input
								id="email-to"
								type="email"
								bind:value={emailForm.to}
								placeholder="nama@domain.com"
								class={inputClass}
							/>
						</div>
						<div>
							<label for="email-subject" class={labelClass}>Subjek (Opsional)</label>
							<input
								id="email-subject"
								type="text"
								bind:value={emailForm.subject}
								placeholder="Halo, saya ingin berdiskusi..."
								class={inputClass}
							/>
						</div>
						<div>
							<label for="email-body" class={labelClass}>Pesan (Opsional)</label>
							<textarea
								id="email-body"
								rows="3"
								bind:value={emailForm.body}
								placeholder="Isi pesan email..."
								class={inputClass}
							></textarea>
						</div>
					{:else if activeType === 'whatsapp'}
						<div>
							<label for="wa-phone" class={labelClass}>Nomor WhatsApp</label>
							<input
								id="wa-phone"
								type="tel"
								bind:value={whatsappForm.phone}
								placeholder="6281234567890"
								class={inputClass}
							/>
							<p class="text-xs text-muted-foreground mt-1.5">
								Gunakan kode negara tanpa tanda <code>+</code> (contoh Indonesia: <code>62</code>).
							</p>
						</div>
						<div>
							<label for="wa-msg" class={labelClass}>Pesan Otomatis (Opsional)</label>
							<textarea
								id="wa-msg"
								rows="3"
								bind:value={whatsappForm.message}
								placeholder="Halo, saya tertarik dengan layanan Anda."
								class={inputClass}
							></textarea>
						</div>
					{/if}
				</div>
			</section>

			<!-- Customization Card -->
			<section class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-5 sm:p-6 space-y-5">
				<h2 class="text-base font-semibold">2. Kustomisasi Tampilan</h2>

				<!-- Color Presets -->
				<div class="space-y-2">
					<span class="block text-sm font-medium text-foreground">Preset Warna</span>
					<div class="flex flex-wrap gap-2">
						{#each colorPresets as preset (preset.name)}
							<button
								type="button"
								onclick={() => {
									fgColor = preset.fg;
									bgColor = preset.bg;
								}}
								class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer {fgColor ===
									preset.fg && bgColor === preset.bg
									? 'border-primary bg-primary/10 text-primary'
									: 'border-border bg-background text-foreground hover:bg-muted'}"
							>
								<span
									class="w-4 h-4 rounded-sm border border-black/15 shrink-0"
									style="background: linear-gradient(135deg, {preset.fg} 50%, {preset.bg} 50%);"
								></span>
								<span>{preset.name}</span>
							</button>
						{/each}
					</div>
				</div>

				<!-- Color Pickers -->
				<div class="grid sm:grid-cols-2 gap-4">
					<div>
						<label for="fg-color" class={labelClass}>Warna Modul (Foreground)</label>
						<div class="flex items-center gap-2">
							<input
								id="fg-color"
								type="color"
								bind:value={fgColor}
								class="w-10 h-10 rounded-lg border border-input bg-background p-1 cursor-pointer shrink-0"
							/>
							<input
								type="text"
								aria-label="Kode hex warna modul"
								bind:value={fgColor}
								class="{inputClass} font-mono uppercase"
							/>
						</div>
					</div>
					<div>
						<label for="bg-color" class={labelClass}>Warna Latar (Background)</label>
						<div class="flex items-center gap-2">
							<input
								id="bg-color"
								type="color"
								bind:value={bgColor}
								class="w-10 h-10 rounded-lg border border-input bg-background p-1 cursor-pointer shrink-0"
							/>
							<input
								type="text"
								aria-label="Kode hex warna latar"
								bind:value={bgColor}
								class="{inputClass} font-mono uppercase"
							/>
						</div>
					</div>
				</div>

				<!-- Size, Margin, ECC -->
				<div class="grid sm:grid-cols-3 gap-4">
					<div>
						<label for="qr-size" class={labelClass}>
							Resolusi Ekspor <span class="text-muted-foreground font-normal">({size}px)</span>
						</label>
						<input
							id="qr-size"
							type="range"
							min="256"
							max="2048"
							step="128"
							bind:value={size}
							class="w-full accent-primary cursor-pointer"
						/>
					</div>

					<div>
						<label for="qr-margin" class={labelClass}>
							Margin <span class="text-muted-foreground font-normal">({margin})</span>
						</label>
						<input
							id="qr-margin"
							type="range"
							min="0"
							max="8"
							step="1"
							bind:value={margin}
							class="w-full accent-primary cursor-pointer"
						/>
					</div>

					<div>
						<label for="qr-ecc" class={labelClass}>Error Correction</label>
						<select
							id="qr-ecc"
							bind:value={ecc}
							disabled={Boolean(logoDataUrl)}
							class="{inputClass} disabled:opacity-60 disabled:cursor-not-allowed"
						>
							<option value="L">L — Low (7%)</option>
							<option value="M">M — Medium (15%)</option>
							<option value="Q">Q — Quartile (25%)</option>
							<option value="H">H — High (30%)</option>
						</select>
					</div>
				</div>

				<!-- Optional Center Logo -->
				<div class="space-y-2 pt-1 border-t border-border">
					<div class="flex items-center justify-between pt-3">
						<div>
							<span class="block text-sm font-medium text-foreground">Logo Tengah (Opsional)</span>
							<span class="text-xs text-muted-foreground">
								Saat logo aktif, Error Correction otomatis disetel ke <strong>H (30%)</strong>.
							</span>
						</div>

						{#if logoDataUrl}
							<button
								type="button"
								onclick={() => (logoDataUrl = null)}
								class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
							>
								<X class="w-3.5 h-3.5" />
								Hapus Logo
							</button>
						{/if}
					</div>

					<label
						class="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border bg-muted/40 hover:bg-muted/70 transition-colors cursor-pointer"
					>
						{#if logoDataUrl}
							<img
								src={logoDataUrl}
								alt="Preview logo"
								class="w-10 h-10 rounded-md object-cover border border-border bg-background shrink-0"
							/>
						{:else}
							<div
								class="w-10 h-10 rounded-md border border-border bg-background flex items-center justify-center text-muted-foreground shrink-0"
							>
								<ImagePlus class="w-4 h-4" />
							</div>
						{/if}
						<div class="text-xs">
							<p class="font-medium text-foreground">
								{logoDataUrl ? 'Ganti gambar logo' : 'Pilih gambar logo (PNG, JPG, WebP, SVG)'}
							</p>
							<p class="text-muted-foreground">Maksimal 2 MB • Tidak diunggah ke server</p>
						</div>
						<input
							type="file"
							accept="image/*"
							onchange={handleLogoUpload}
							class="sr-only"
						/>
					</label>

					{#if logoError}
						<p class="text-xs text-destructive">{logoError}</p>
					{/if}
				</div>
			</section>
		</div>

		<!-- Right Column: Sticky Preview & Export -->
		<div class="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
			<section class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-5 sm:p-6 space-y-5">
				<div class="flex items-center justify-between gap-2">
					<h2 class="text-base font-semibold">Live Preview</h2>
					<div class="flex items-center gap-2 text-xs">
						<span class="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground border border-border font-mono">
							ECC {effectiveEcc}
						</span>
						<span class="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground border border-border font-mono">
							{contrastCheck.ratio.toFixed(1)}:1
						</span>
					</div>
				</div>

				<!-- Canvas Box -->
				<div class="flex items-center justify-center p-6 rounded-xl border border-border bg-muted/40 min-h-[300px]">
					{#if payloadResult.payload}
						<canvas
							bind:this={canvasEl}
							class="rounded-lg shadow-sm border border-black/10 max-w-full h-auto"
							width="320"
							height="320"
						></canvas>
					{:else}
						<div class="text-center space-y-2 text-muted-foreground">
							<QrCode class="w-12 h-12 mx-auto opacity-40" />
							<p class="text-sm">Isi konten di sebelah kiri untuk menampilkan QR code.</p>
						</div>
					{/if}
				</div>

				{#if renderError}
					<div class="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
						<AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
						<span>{renderError}</span>
					</div>
				{/if}

				{#if contrastCheck.message}
					<div
						class="flex items-start gap-2 rounded-lg border p-3 text-xs {contrastCheck.status ===
						'low-contrast'
							? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
							: 'border-border bg-muted text-muted-foreground'}"
					>
						<AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
						<span>{contrastCheck.message}</span>
					</div>
				{/if}

				<!-- Action Buttons -->
				<div class="space-y-2.5">
					<div class="grid grid-cols-2 gap-2.5">
						<button
							type="button"
							onclick={handleDownloadPng}
							disabled={!payloadResult.payload}
							class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors cursor-pointer"
						>
							<Download class="w-4 h-4" />
							<span>PNG</span>
						</button>

						<button
							type="button"
							onclick={handleDownloadSvg}
							disabled={!payloadResult.payload}
							class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-border bg-background hover:bg-muted text-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
						>
							<FileCode2 class="w-4 h-4" />
							<span>SVG</span>
						</button>
					</div>

					<button
						type="button"
						onclick={handleCopyImage}
						disabled={!payloadResult.payload}
						class="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-border bg-background hover:bg-muted text-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
					>
						{#if statusFeedback}
							<Check class="w-4 h-4 text-primary" />
							<span>{statusFeedback}</span>
						{:else}
							<Copy class="w-4 h-4" />
							<span>Copy Gambar PNG</span>
						{/if}
					</button>
				</div>
			</section>

			<!-- Local History Card -->
			{#if historyItems.length > 0}
				<section class="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-5 space-y-3">
					<div class="flex items-center justify-between">
						<div class="inline-flex items-center gap-2 text-sm font-semibold">
							<History class="w-4 h-4 text-muted-foreground" />
							<span>Riwayat Lokal</span>
						</div>
						<button
							type="button"
							onclick={handleClearHistory}
							class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
						>
							<Trash2 class="w-3.5 h-3.5" />
							<span>Hapus</span>
						</button>
					</div>

					<div class="space-y-1.5">
						{#each historyItems as item (item.id)}
							<button
								type="button"
								onclick={() => applyHistoryItem(item)}
								class="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-border bg-background hover:bg-muted text-left transition-colors cursor-pointer"
							>
								<span
									class="w-4 h-4 rounded-sm border border-black/15 shrink-0"
									style="background: linear-gradient(135deg, {item.fgColor} 50%, {item.bgColor} 50%);"
								></span>
								<div class="min-w-0 flex-1">
									<p class="text-xs font-medium text-foreground truncate">{item.label}</p>
									<p class="text-[11px] text-muted-foreground uppercase">{item.type}</p>
								</div>
							</button>
						{/each}
					</div>
				</section>
			{/if}
		</div>
	</div>
</div>
