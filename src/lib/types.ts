export type QrInputType = 'url' | 'text' | 'wifi' | 'email' | 'whatsapp';
export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface UrlForm {
	url: string;
}

export interface TextForm {
	text: string;
}

export interface WifiForm {
	ssid: string;
	password: string;
	encryption: WifiEncryption;
	hidden: boolean;
}

export interface EmailForm {
	to: string;
	subject: string;
	body: string;
}

export interface WhatsappForm {
	phone: string;
	message: string;
}

export interface QrRenderConfig {
	size: number;
	margin: number;
	fgColor: string;
	bgColor: string;
	ecc: QrErrorCorrectionLevel;
	logoDataUrl: string | null;
}

export interface QrHistoryItem {
	id: string;
	type: QrInputType;
	label: string;
	payload: string;
	fgColor: string;
	bgColor: string;
	createdAt: number;
}
