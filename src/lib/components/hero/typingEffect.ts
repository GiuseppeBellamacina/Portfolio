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

/**
 * Types and deletes the phrases, one after the other.
 * Calls `onUpdate` with what is on screen on each tick.
 */
export function startTypingEffect(
	getTexts: () => string[],
	onUpdate: (runs: Run[]) => void
): () => void {
	let texts = getTexts();
	let textIndex = 0;
	let charIndex = 0;
	let isDeleting = false;
	let isPaused = false;
	let timeout: ReturnType<typeof setTimeout> | undefined;
	let cancelled = false;

	function tick() {
		if (cancelled) return;
		// Refresh texts only between words (charIndex === 0) to avoid mid-word swaps
		if (charIndex === 0 && !isDeleting) {
			texts = getTexts();
			if (textIndex >= texts.length) textIndex = 0;
		}
		const phrase = texts[textIndex];
		const length = phrase.replaceAll('**', '').length;

		if (isPaused) {
			isPaused = false;
			isDeleting = true;
			setTimeout(tick, 1200);
			return;
		}

		if (isDeleting) {
			charIndex--;
			onUpdate(typedUpTo(phrase, charIndex));

			if (charIndex === 0) {
				isDeleting = false;
				textIndex = (textIndex + 1) % texts.length;
				setTimeout(tick, 300);
			} else {
				setTimeout(tick, 16);
			}
		} else {
			charIndex++;
			onUpdate(typedUpTo(phrase, charIndex));

			if (charIndex === length) {
				isPaused = true;
				setTimeout(tick, 1200);
			} else {
				setTimeout(tick, 48);
			}
		}
	}

	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
		onUpdate(typedUpTo(texts[0], Infinity));
	else timeout = setTimeout(tick, 1000);
	return () => {
		cancelled = true;
		if (timeout !== undefined) clearTimeout(timeout);
	};
}
