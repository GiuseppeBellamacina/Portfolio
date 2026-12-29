/** A piece of the phrase; those between ** stand out */
export interface Run {
	typed: string;
	/** Still to type: it holds its place, so no word jumps to the next line half typed */
	rest: string;
	accent: boolean;
}

function typedUpTo(phrase: string, n: number): Run[] {
	return phrase.split('**').map((text, i) => {
		const typed = text.slice(0, Math.max(0, n));
		n -= text.length;
		return { typed, rest: text.slice(typed.length), accent: i % 2 === 1 };
	});
}

const length = (phrase: string) => phrase.replaceAll('**', '').length;

/**
 * Types and deletes the phrases, one after the other.
 * Calls `onUpdate` with what is on screen on each tick. `relang` shows as much of the same phrase
 * as is on screen, taken again from `getTexts`.
 */
export function startTypingEffect(
	getTexts: () => string[],
	onUpdate: (runs: Run[]) => void
): { stop: () => void; relang: () => void } {
	let texts = getTexts();
	let textIndex = 0;
	let charIndex = 0;
	// Set as soon as the phrase is whole: the wait before the first letter goes is part of it
	let isDeleting = false;
	let timeout: ReturnType<typeof setTimeout> | undefined;
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function next(ms: number) {
		clearTimeout(timeout);
		timeout = setTimeout(tick, ms);
	}

	function tick() {
		// Refresh texts only between words (charIndex === 0) to avoid mid-word swaps
		if (charIndex === 0 && !isDeleting) {
			texts = getTexts();
			if (textIndex >= texts.length) textIndex = 0;
		}
		const phrase = texts[textIndex];

		if (isDeleting) {
			charIndex--;
			onUpdate(typedUpTo(phrase, charIndex));

			if (charIndex === 0) {
				isDeleting = false;
				textIndex = (textIndex + 1) % texts.length;
				next(300);
			} else {
				next(16);
			}
		} else {
			charIndex++;
			onUpdate(typedUpTo(phrase, charIndex));

			isDeleting = charIndex >= length(phrase);
			next(isDeleting ? 2400 : 48);
		}
	}

	function relang() {
		if (still) return onUpdate(typedUpTo(getTexts()[0], Infinity));
		const erasing = isDeleting && charIndex < length(texts[textIndex]);
		texts = getTexts();
		if (textIndex >= texts.length) textIndex = 0;
		if (charIndex === 0) return;
		const phrase = texts[textIndex];
		charIndex = Math.min(charIndex, length(phrase));
		onUpdate(typedUpTo(phrase, charIndex));
		if (erasing) return;
		// Typing goes on where it was; a phrase that is already whole is left to be read
		isDeleting = charIndex === length(phrase);
		next(isDeleting ? 2400 : 48);
	}

	if (still) onUpdate(typedUpTo(texts[0], Infinity));
	else next(1000);
	return { stop: () => clearTimeout(timeout), relang };
}
