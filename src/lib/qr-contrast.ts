export type ContrastStatus = 'ok' | 'low-contrast' | 'inverted';

export interface ContrastCheck {
	ratio: number;
	status: ContrastStatus;
	message: string | null;
}

function parseHex(hex: string): [number, number, number] | null {
	const cleaned = hex.trim().replace(/^#/, '');
	if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
		return [
			parseInt(cleaned[0] + cleaned[0], 16),
			parseInt(cleaned[1] + cleaned[1], 16),
			parseInt(cleaned[2] + cleaned[2], 16)
		];
	}
	if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
		return [
			parseInt(cleaned.slice(0, 2), 16),
			parseInt(cleaned.slice(2, 4), 16),
			parseInt(cleaned.slice(4, 6), 16)
		];
	}
	return null;
}

function toLinear(channel: number): number {
	const s = channel / 255;
	return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getLuminance(hex: string): number {
	const rgb = parseHex(hex);
	if (!rgb) return 0;
	const [r, g, b] = rgb;
	return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
	const l1 = getLuminance(fgHex);
	const l2 = getLuminance(bgHex);
	const lighter = Math.max(l1, l2);
	const darker = Math.min(l1, l2);
	return (lighter + 0.05) / (darker + 0.05);
}

export function checkQrContrast(fgHex: string, bgHex: string): ContrastCheck {
	const fgLum = getLuminance(fgHex);
	const bgLum = getLuminance(bgHex);
	const ratio = getContrastRatio(fgHex, bgHex);

	if (ratio < 3.0) {
		return {
			ratio,
			status: 'low-contrast',
			message: `Kontras rendah (${ratio.toFixed(1)}:1). Disarankan minimal 3.0:1 agar mudah dipindai kamera HP.`
		};
	}

	if (fgLum > bgLum) {
		return {
			ratio,
			status: 'inverted',
			message:
				'Warna modul lebih terang dari latar belakang (inverted). Sebagian scanner lama lebih akurat dengan modul gelap di latar terang.'
		};
	}

	return {
		ratio,
		status: 'ok',
		message: null
	};
}
