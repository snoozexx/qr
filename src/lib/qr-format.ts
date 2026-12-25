import type { EmailForm, QrInputType, TextForm, UrlForm, WhatsappForm, WifiForm } from './types.ts';

/**
 * Escapes special characters required by the ZXing / WPA3 Wi-Fi QR specification.
 * Backslashes MUST be escaped first to avoid double-escaping newly added backslashes.
 */
export function escapeWifi(value: string): string {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/:/g, '\\:')
		.replace(/,/g, '\\,')
		.replace(/"/g, '\\"');
}

export function normalizeUrl(raw: string): string {
	const trimmed = raw.trim();
	if (!trimmed) return '';
	if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
		return trimmed;
	}
	return `https://${trimmed}`;
}

export function buildWifiPayload(form: WifiForm): string {
	const ssid = form.ssid.trim();
	if (!ssid) return '';

	const escapedSsid = escapeWifi(ssid);
	const hidden = form.hidden ? 'true' : 'false';

	if (form.encryption === 'nopass') {
		return `WIFI:T:nopass;S:${escapedSsid};H:${hidden};;`;
	}

	const escapedPass = escapeWifi(form.password);
	return `WIFI:T:${form.encryption};S:${escapedSsid};P:${escapedPass};H:${hidden};;`;
}

export function buildEmailPayload(form: EmailForm): string {
	const to = form.to.trim();
	if (!to) return '';

	const params = new URLSearchParams();
	if (form.subject.trim()) params.set('subject', form.subject.trim());
	if (form.body.trim()) params.set('body', form.body.trim());

	const query = params.toString();
	return query ? `mailto:${to}?${query}` : `mailto:${to}`;
}

export function buildWhatsappPayload(form: WhatsappForm): string {
	const digits = form.phone.replace(/\D/g, '');
	if (!digits) return '';

	const message = form.message.trim();
	if (!message) return `https://wa.me/${digits}`;

	return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface QrPayloadResult {
	payload: string;
	label: string;
}

export function buildQrPayload(
	type: QrInputType,
	forms: {
		url: UrlForm;
		text: TextForm;
		wifi: WifiForm;
		email: EmailForm;
		whatsapp: WhatsappForm;
	}
): QrPayloadResult {
	switch (type) {
		case 'url': {
			const payload = normalizeUrl(forms.url.url);
			return { payload, label: payload.replace(/^https?:\/\//, '') || 'URL' };
		}
		case 'text': {
			const payload = forms.text.text.trim();
			const short = payload.length > 36 ? `${payload.slice(0, 36)}…` : payload;
			return { payload, label: short || 'Text' };
		}
		case 'wifi': {
			const payload = buildWifiPayload(forms.wifi);
			return { payload, label: forms.wifi.ssid.trim() ? `Wi-Fi: ${forms.wifi.ssid.trim()}` : 'Wi-Fi' };
		}
		case 'email': {
			const payload = buildEmailPayload(forms.email);
			return { payload, label: forms.email.to.trim() || 'Email' };
		}
		case 'whatsapp': {
			const payload = buildWhatsappPayload(forms.whatsapp);
			const digits = forms.whatsapp.phone.replace(/\D/g, '');
			return { payload, label: digits ? `WA: +${digits}` : 'WhatsApp' };
		}
	}
}
