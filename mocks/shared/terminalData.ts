// Same data as the site; A and B have a readable bio next to the terminal, so it opens with a greeting
import type { Translation } from '$lib/i18n';
import * as site from '$lib/components/terminal/terminalData';
export * from '$lib/components/terminal/terminalData';

export function buildInitialHistory(tr: Translation): site.HistoryEntry[] {
	if (document.documentElement.dataset.mock === 'c') return site.buildInitialHistory(tr);
	return [
		{ type: 'output', text: tr.term_hello },
		{ type: 'output', text: tr.term_bootHelp }
	];
}
