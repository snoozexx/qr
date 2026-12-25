import type { QrHistoryItem } from './types.ts';

const STORAGE_KEY = 'qr_generator_history_v1';
const MAX_ITEMS = 8;

export function loadHistory(): QrHistoryItem[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.slice(0, MAX_ITEMS) : [];
	} catch {
		return [];
	}
}

export function saveHistoryItem(item: Omit<QrHistoryItem, 'id' | 'createdAt'>): QrHistoryItem[] {
	if (typeof window === 'undefined') return [];
	const current = loadHistory();
	// Avoid consecutive duplicates with identical payload and colors
	const filtered = current.filter((existing) => existing.payload !== item.payload);
	const next: QrHistoryItem[] = [
		{
			...item,
			id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
			createdAt: Date.now()
		},
		...filtered
	].slice(0, MAX_ITEMS);

	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	} catch {
		// Ignore quota or storage restriction errors
	}
	return next;
}

export function clearHistory(): void {
	if (typeof window === 'undefined') return;
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		// Ignore storage restriction errors
	}
}
