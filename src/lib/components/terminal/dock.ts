// Whether the terminal panel is on screen. By itself it opens next to the bio, where there is room;
// what the visitor chooses wins over that, until they choose again.
import { derived, writable } from 'svelte/store';

const choice = writable<'open' | 'closed' | null>(null);
/** About is on screen, on a window wide enough for text and panel side by side */
export const besideBio = writable(false);
export const dockShown = derived([choice, besideBio], ([c, bio]) => (c ? c === 'open' : bio));

const openDock = () => choice.set('open');
export const closeDock = () => choice.set('closed');

/** The `>_` key and About's button */
export function askTerminal() {
	dispatchEvent(new Event('terminal-open'));
	openDock();
}
