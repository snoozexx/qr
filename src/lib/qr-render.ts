import QRCode from 'qrcode';
import type { QrErrorCorrectionLevel, QrRenderConfig } from './types.ts';

function getEffectiveEcc(config: QrRenderConfig): QrErrorCorrectionLevel {
	// Always upgrade to High (30% recovery) when a center logo overlays the matrix
	return config.logoDataUrl ? 'H' : config.ecc;
}

function drawRoundedRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number
) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + w - r, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + r);
	ctx.lineTo(x + w, y + h - r);
	ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error('Gagal memuat gambar logo'));
		img.src = src;
	});
}

export async function renderQrToCanvas(
	canvas: HTMLCanvasElement,
	payload: string,
	config: QrRenderConfig,
	overrideSize?: number
): Promise<void> {
	const width = overrideSize ?? config.size;
	const ecc = getEffectiveEcc(config);

	await QRCode.toCanvas(canvas, payload, {
		errorCorrectionLevel: ecc,
		width,
		margin: config.margin,
		color: {
			dark: config.fgColor,
			light: config.bgColor
		}
	});

	if (!config.logoDataUrl) return;

	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	const img = await loadImage(config.logoDataUrl);
	const logoSize = Math.round(width * 0.21);
	const pad = Math.max(4, Math.round(width * 0.018));
	const boxSize = logoSize + pad * 2;
	const boxX = (width - boxSize) / 2;
	const boxY = (width - boxSize) / 2;
	const radius = Math.max(6, Math.round(boxSize * 0.16));

	// Draw solid background backing behind logo so surrounding modules stay clean
	ctx.save();
	drawRoundedRect(ctx, boxX, boxY, boxSize, boxSize, radius);
	ctx.fillStyle = config.bgColor;
	ctx.fill();
	ctx.restore();

	// Clip and draw logo centered inside backing
	const logoX = (width - logoSize) / 2;
	const logoY = (width - logoSize) / 2;
	const innerRadius = Math.max(4, radius - pad * 0.5);
	ctx.save();
	drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, innerRadius);
	ctx.clip();
	ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
	ctx.restore();
}

export async function generateQrSvg(payload: string, config: QrRenderConfig): Promise<string> {
	const width = config.size;
	const ecc = getEffectiveEcc(config);

	const svgString = await QRCode.toString(payload, {
		type: 'svg',
		errorCorrectionLevel: ecc,
		width,
		margin: config.margin,
		color: {
			dark: config.fgColor,
			light: config.bgColor
		}
	});

	if (!config.logoDataUrl) return svgString;

	// Inject logo using the SVG's own viewBox dimensions so scaling stays accurate
	const viewBoxMatch = svgString.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
	const vbSize = viewBoxMatch ? parseFloat(viewBoxMatch[1]) : width;
	const logoSize = vbSize * 0.21;
	const pad = vbSize * 0.018;
	const boxSize = logoSize + pad * 2;
	const boxPos = (vbSize - boxSize) / 2;
	const logoPos = (vbSize - logoSize) / 2;
	const radius = boxSize * 0.16;

	const safeHref = config.logoDataUrl.replace(/"/g, '&quot;');
	const overlay = `<rect x="${boxPos.toFixed(2)}" y="${boxPos.toFixed(2)}" width="${boxSize.toFixed(2)}" height="${boxSize.toFixed(2)}" rx="${radius.toFixed(2)}" fill="${config.bgColor}" /><image href="${safeHref}" x="${logoPos.toFixed(2)}" y="${logoPos.toFixed(2)}" width="${logoSize.toFixed(2)}" height="${logoSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" />`;

	return svgString.replace('</svg>', `${overlay}</svg>`);
}

export async function downloadQrPng(payload: string, config: QrRenderConfig): Promise<void> {
	const offscreen = document.createElement('canvas');
	await renderQrToCanvas(offscreen, payload, config, config.size);
	const dataUrl = offscreen.toDataURL('image/png');
	const link = document.createElement('a');
	link.href = dataUrl;
	link.download = `qr-snoozex-${Date.now()}.png`;
	document.body.appendChild(link);
	link.click();
	link.remove();
}

export async function downloadQrSvg(payload: string, config: QrRenderConfig): Promise<void> {
	const svg = await generateQrSvg(payload, config);
	const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `qr-snoozex-${Date.now()}.svg`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}

export async function copyQrPngToClipboard(payload: string, config: QrRenderConfig): Promise<void> {
	if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
		throw new Error('Browser tidak mendukung menyalin gambar ke clipboard.');
	}

	const offscreen = document.createElement('canvas');
	await renderQrToCanvas(offscreen, payload, config, config.size);

	const blob = await new Promise<Blob | null>((resolve) =>
		offscreen.toBlob((result) => resolve(result), 'image/png')
	);

	if (!blob) {
		throw new Error('Gagal membuat gambar PNG untuk clipboard.');
	}

	await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
