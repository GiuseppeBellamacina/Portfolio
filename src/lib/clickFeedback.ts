import { reducedMotion } from './site';

// Every press answers: the control's icon makes its own move, and at New Year or with the rainbow
// theme a few stars fly from the point

const at = (x: number, y: number, more = '') => ({ transform: `translate(${x}px, ${y}px)${more}` });

const MOVES: [RegExp, Keyframe[]][] = [
	// The letter leaves, and a new one drops in
	[
		/envelope/,
		[
			at(0, 0),
			{ ...at(22, -18, ' rotate(-20deg)'), opacity: 0, offset: 0.45 },
			{ ...at(0, -14), opacity: 0, offset: 0.5 },
			at(0, 0)
		]
	],
	[/download/, [at(0, 0), at(0, 6), at(0, -3), at(0, 0)]],
	[/(left|backward)/, [at(0, 0), at(-7, 0), at(0, 0)]],
	[/(right|forward)/, [at(0, 0), at(7, 0), at(0, 0)]],
	[/(xmark|times)/, [{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }]]
];
const HOP = [at(0, 0), at(0, -7, ' rotate(-12deg)'), at(0, 0, ' rotate(8deg)'), at(0, 0)];

function sparks(x: number, y: number) {
	const rainbow = document.body.classList.contains('theme-rainbow');
	if (!rainbow && !document.body.classList.contains('season-newyear')) return;
	for (let i = 0; i < 7; i++) {
		const star = document.createElement('span');
		star.className = 'click-spark';
		star.style.left = `${x}px`;
		star.style.top = `${y}px`;
		if (rainbow) star.style.setProperty('--primary-color', `hsl(${i * 51} 90% 65%)`);
		document.body.append(star);
		const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.8;
		const far = 18 + Math.random() * 20;
		star.animate(
			[
				{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
				{ ...at(Math.cos(angle) * far, Math.sin(angle) * far, ' scale(0)'), opacity: 0 }
			],
			{ duration: 380 + Math.random() * 180, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
		).onfinish = () => star.remove();
	}
}

function onClick(e: MouseEvent) {
	// Turi answers a tap in his own way
	const control = (e.target as Element).closest?.('a[href], button:not(.mascot-hit)');
	if (!control || reducedMotion()) return;
	// From the keyboard there is no pointer: the middle of the control
	const box = control.getBoundingClientRect();
	// The download clicks a link of its own, which is nowhere on the page
	if (!box.width) return;
	if (e.detail) sparks(e.clientX, e.clientY);
	else sparks(box.left + box.width / 2, box.top + box.height / 2);
	// The CV button tells its own story (app.css)
	if (control.classList.contains('cv-btn')) return;
	const icon = control.querySelector('i[class*="fa-"]');
	if (!icon) return;
	const move = MOVES.find(([name]) => name.test(icon.className))?.[1] ?? HOP;
	icon.animate(move, { duration: 500, easing: 'ease-out' });
}

export function initClickFeedback(): () => void {
	// Capture: a control that stops the event still gets its answer
	document.addEventListener('click', onClick, true);
	return () => document.removeEventListener('click', onClick, true);
}
