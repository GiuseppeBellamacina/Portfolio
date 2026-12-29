<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { get } from 'svelte/store';
	import { lang, t, type Lang } from '$lib/i18n';
	import { whenBooted } from '$lib/boot';
	import type { Translations } from '$lib/i18n';
	import { skillCategories } from '$lib/components/skills/skillsData';
	import { projects } from '$lib/components/projects/projectsData';
	import { createChooser, type Source } from './chatter';
	import { translateLine } from './translate';
	import { createCarry, type Mood } from './carry';
	import { lineId } from './lineId';
	import { CHARACTER_IDS, type CharacterId, type ModelId } from './characters';
	import type { Expression } from './faces';
	import {
		flightAt,
		planFlight,
		type Flight,
		type Point,
		step,
		isResting,
		type Body,
		type Bounds
	} from './physics';
	import {
		anchors,
		sectionLines,
		projectLines,
		categoryLine,
		categoryLines,
		allSkillsLine,
		complaints,
		angryLines,
		arancinoLines,
		backLines,
		placeLines,
		dockLines,
		clickLines,
		ideaLines,
		idleLines,
		triviaLines,
		streakLines,
		annoyedLines,
		dodgeLines,
		backTabLines,
		wakeLines,
		carryLines,
		shakenAwakeLines,
		introLines,
		konamiHints,
		sceneLines,
		pick,
		friendLines,
		swapLines,
		projectsViewLines,
		elevatorLines,
		rideShouts,
		rideEndLines,
		seasonLines,
		shoutLines,
		unmuteLine,
		parseLine,
		experienceLines,
		type Line,
		type Season,
		type SectionId
	} from './mascotData';
	import type { VoxelMascot } from './voxelEngine';
	import { covered, findSpot, spotBox, type Box, type Spot } from './words';
	import { besideBio, dockShown, dockSnow } from '$lib/components/terminal/dock';
	import './mascot.css';

	const CHAR_KEY = 'portfolio-mascot';
	const MUTE_KEY = 'portfolio-mascot-muted';
	const NAV_H = 72;
	const SECTIONS: SectionId[] = ['home', 'about', 'experience', 'projects', 'skills', 'contact'];
	const TOTAL_SKILLS = skillCategories.reduce((n, c) => n + c.icons.length, 0);

	let el: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let bubbleEl: HTMLDivElement | undefined = $state();
	let visible = $state(false);
	let muted = $state(false);
	// A line is split on **…** into plain and bold runs; typing reveals `shown` characters
	type Run = { text: string; bold: boolean };
	let runs = $state<Run[]>([]);
	let shown = $state(0);
	let typedRuns = $derived.by(() => {
		const out: Run[] = [];
		let left = shown;
		for (const r of runs) {
			if (left <= 0) break;
			out.push({ text: r.text.slice(0, left), bold: r.bold });
			left -= r.text.length;
		}
		return out;
	});
	// Font size of the strip's text, by how long the line is (its box has a fixed height)
	let fit = $derived.by(() => {
		const n = runs.reduce((sum, r) => sum + r.text.length, 0);
		return n <= 60 ? 'fit-l' : n <= 70 ? 'fit-m' : 'fit-s';
	});
	let speaking = $state(false);
	/** Short scream shown while it flies, when normal lines are held back */
	let shout = $state<string | null>(null);
	let shoutEl: HTMLDivElement | undefined = $state();
	/** Gliding to a new spot: the bubble hides, new lines wait for the arrival */
	let traveling = $state(false);
	let queued: { line: string; face: Expression } | null = null;

	let engine: VoxelMascot | null = null;
	let reducedMotion = false;

	function load(key: string) {
		try {
			return localStorage.getItem(key);
		} catch {
			return null;
		}
	}
	function store(key: string, value: string | null) {
		try {
			if (value === null) localStorage.removeItem(key);
			else localStorage.setItem(key, value);
		} catch {
			/* storage blocked: the choice just won't persist */
		}
	}
	// The chooser's memory; reading `localStorage` itself can throw when storage is blocked
	const safeStorage = {
		getItem: (key: string) => localStorage.getItem(key),
		setItem: (key: string, value: string) => localStorage.setItem(key, value)
	};
	const idLog: string[] = [];
	const GAGS = ['tape', 'speaker'] as const;
	const KONAMI_SCENES = ['off', 'daft'] as const;
	// The synth's LED matrix is a face grid: these patterns light it up on the beat
	const SYNTH_LEDS: Expression[] = ['happy', 'wow', 'dizzy', 'star', 'love', 'angry', 'tired'];
	const GLANCES: Expression[] = ['wink', 'think', 'happy', 'smug', 'shy', 'worried'];

	// What it says on its own (taps, quiet spells) comes from chatter.ts: sources compete, lines
	// already said are strongly discouraged, a small exhausted set sits out, topics vary
	const chooser = createChooser({
		storage: typeof window === 'undefined' ? undefined : safeStorage,
		onSay: import.meta.env.DEV ? logLine : undefined
	});

	// Dev only: which line, of which group. In the console, `copy(__turi.ids())` takes them all
	function logLine(raw: string, source: string) {
		const id = lineId(raw);
		idLog.push(id);
		console.log(`[turi] ${id} (${source}) ${raw}`);
	}

	// One line of a list, by the same memory as the chatter: none twice while one is left unsaid
	function draw<T extends string | Line>(lines: readonly T[]): T {
		return chooser.choose([{ id: 'list', lines, weight: 1, face: 'normal' }])!.line as T;
	}
	let sectionSince = performance.now();
	function chatter(sources: Source[]) {
		// The longer it stays in a section, the more that section's own lines are wanted
		const dwell = Math.min(1, (performance.now() - sectionSince) / 60000);
		const c = chooser.choose(
			sources.map((s) => (s.id === 'section' ? { ...s, boost: 1 + dwell } : s))
		);
		if (!c) return;
		if (c.source === 'section') sectionSince = performance.now();
		sayRaw(c.raw, c.face);
	}

	// The Arancino has its own voice (Catanese): its sets, when it is the one on stage
	const own = () =>
		character === 'arancino'
			? arancinoLines[get(lang)]
			: ({} as Partial<(typeof arancinoLines)['it']>);

	let character: CharacterId = 'turi';

	const TOTAL_PROJECTS = projects.length;
	const HIGHLIGHTS = projects.filter((p) => p.importance === 3).length;

	function fill(text: string, l: Lang = get(lang)) {
		const name = character === 'turi' ? 'Turi' : l === 'it' ? 'l’Arancino' : 'the Arancino';
		return text
			.replace('{n}', String(TOTAL_SKILLS))
			.replace('{p}', String(TOTAL_PROJECTS))
			.replace('{h}', String(HIGHLIGHTS))
			.replace('{name}', name);
	}

	// One source per theme, together weighing 5
	const trivia = (l: Lang): Source[] =>
		Object.entries(triviaLines[l]).map(([theme, lines]) => ({
			id: `trivia.${theme}`,
			lines,
			weight: 1.25,
			face: 'wink'
		}));

	// Section lines too, so coming back to a section doesn't repeat itself
	const sectionLine = (id: SectionId): Line => {
		const line = draw(sectionLines[get(lang)][id]);
		sectionSince = performance.now();
		return line;
	};

	function season(): Season | null {
		// Hats and seasonal quips are Turi's thing
		if (character !== 'turi') return null;
		const c = document.body.classList;
		if (c.contains('season-snow')) return 'christmas';
		if (c.contains('season-newyear')) return 'newyear';
		if (c.contains('tod-night')) return 'night';
		if (c.contains('season-summer')) return 'summer';
		return null;
	}

	// ── Speech bubble ──
	let typeTimer: ReturnType<typeof setInterval> | undefined;
	let hideTimer: ReturnType<typeof setTimeout> | undefined;

	// During a swap the newcomer speaks too: the bubble, the face and the mouth follow it
	let speaker: 'main' | 'guest' = 'main';
	const speakerEngine = () => (speaker === 'guest' ? guestEngine : engine);

	const devLog: string[] = [];
	function say(line: string, face: Expression = 'normal') {
		// Asleep on the floor: not a word, and the face stays asleep
		if (nap === 'bed') return;
		if (traveling) {
			queued = { line, face };
			return;
		}
		speakerEngine()?.setExpression(face);
		if (muted || powerOff || !visible) return;
		// A scene picks its lines when it starts: the language may have changed since
		line = inLang(line, get(lang)) ?? line;
		if (import.meta.env.DEV) devLog.push(line);
		lastSayAt = performance.now();
		clearInterval(typeTimer);
		clearTimeout(hideTimer);
		speaking = true;
		write(line);
		type(0);
	}

	/** The line in the bubble, as said */
	let saying = '';
	const inLang = (line: string, to: Lang) =>
		translateLine(line, to === 'it' ? 'en' : 'it', to, fill);

	function write(line: string) {
		saying = line;
		runs = line
			.split('**')
			.map((text, i) => ({ text, bold: i % 2 === 1 }))
			.filter((r) => r.text);
		spot = sizes = null;
	}

	function type(from: number) {
		const total = runs.reduce((n, r) => n + r.text.length, 0);
		const done = () => {
			speakerEngine()?.setTalking(false);
			hideTimer = setTimeout(() => {
				speaking = false;
				if (mode === 'docked') engine?.setExpression('normal');
			}, 6500);
		};
		shown = reducedMotion ? total : Math.min(from, total);
		if (shown >= total) return done();
		speakerEngine()?.setTalking(true);
		typeTimer = setInterval(() => {
			shown++;
			if (shown >= total) {
				clearInterval(typeTimer);
				done();
			}
		}, 22);
	}

	// The language changed under a line: as much of it as was written shows at once in the other
	// one, and the writing goes on from there
	function relang(to: Lang) {
		if (shout) shout = inLang(shout, to) ?? shout;
		const next = runs.length ? inLang(saying, to) : null;
		if (next === null) return;
		write(next);
		// Already gone quiet: the strip on phones still shows it
		if (!speaking) {
			shown = next.length;
			return;
		}
		clearInterval(typeTimer);
		clearTimeout(hideTimer);
		type(shown);
	}

	// A line from the sets: it may carry its own face ('tired|text'), else `fallback`
	function sayRaw(raw: string, fallback: Expression = 'normal') {
		const l = parseLine(raw, fallback);
		say(fill(l.text), l.face);
	}

	// The shout is plain text: no bold markers
	const plain = (s: string) => s.replaceAll('**', '');

	// Powered off (the Konami code): it looks at nothing and reacts to nothing
	let powerOff = false;
	// Left alone: first it dozes where it is, then it sinks to the floor and goes to bed there
	// (not saved: the next visit starts awake)
	let nap = $state<null | 'doze' | 'bed'>(null);
	/** Where it sleeps; `y` goes down to the floor, slowly */
	let bed = { x: 0, y: 0 };
	const SINK = 90; // px/s
	// Woken by being shaken or thrown: once let go, that is what he talks about
	let shaken = false;
	// Said once: a later trip (switched off and on again) has nothing to do with that carry
	function letGo(lines: string[]) {
		const about = shaken ? shakenAwakeLines[get(lang)] : mood ? carryLines[get(lang)].after : lines;
		shaken = false;
		mood = 0;
		return about;
	}
	/** Switched off or in bed: nothing on the page moves it or makes it talk */
	const out = () => powerOff || nap === 'bed';
	function setGag(g: 'none' | 'off' | (typeof GAGS)[number]) {
		const wasOff = powerOff;
		powerOff = g === 'off';
		engine?.setGag(g);
		if (!powerOff || wasOff || swapping) return;
		// Just switched off: it drops where it is and stays there, like any dead weight
		const b = bounds();
		const floor = b.height - radius;
		if (reducedMotion) {
			body.vx = body.vy = 0;
			body.y = floor;
			placed = { fx: body.x / b.width, fy: floor / b.height };
			mode = 'docked';
			return;
		}
		body.vx = body.vy = body.spin = 0;
		restMs = 0;
		mode = 'flying';
	}

	function mute() {
		muted = true;
		speaking = false;
		clearInterval(typeTimer);
		engine?.setTalking(false);
		setGag(pick(GAGS));
		store(MUTE_KEY, '1');
	}

	// ── Motion: docked (spring to the section anchor), held, flying (physics), returning ──
	type Mode = 'docked' | 'held' | 'flying' | 'returning' | 'launching';
	let mode: Mode = 'docked';
	const body: Body = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, spin: 0 };
	let size = 170;
	let radius = 48;
	let compact = false;
	// Under this width the mascot lives in a strip under the navbar, with its own reserved
	// space for what it says, instead of floating over the page
	const STRIP_BELOW = 768;
	const STRIP_H = 84;
	const STRIP_H_MUTED = 52;
	let strip = $state(false);
	let stripEl: HTMLDivElement | undefined = $state();
	let navBottom = NAV_H;
	/** The middle of the strip's dock: where the mascot sits on a phone */
	let dock = { x: 52, y: NAV_H + STRIP_H / 2 };
	const stripHeight = () => (muted ? STRIP_H_MUTED : STRIP_H);

	// The page reads these two to leave room for the strip (hero padding, scroll offsets, panels)
	function updateStripVars() {
		// Layout position, not getBoundingClientRect: the navbar starts slid up by its entrance
		// transform, which would put the strip too high once it settles
		const nav = document.querySelector<HTMLElement>('.navbar');
		navBottom = nav ? nav.offsetTop + nav.offsetHeight : NAV_H;
		const h = strip && visible ? stripHeight() : 0;
		const root = document.documentElement.style;
		root.setProperty('--turi-nav', `${navBottom}px`);
		root.setProperty('--turi-strip', `${h}px`);
		dock = { x: 52, y: navBottom + stripHeight() / 2 };
	}

	function applyLayout() {
		compact = innerWidth < 1360;
		strip = innerWidth < STRIP_BELOW;
		// The model fills ~78% of the box: the rest is room to lean, squash and shake
		size = strip ? 88 : compact ? 166 : 214;
		radius = Math.round(size * 0.25);
		el.style.width = el.style.height = `${size}px`;
		updateStripVars();
	}

	let resizeTimer: ReturnType<typeof setTimeout> | undefined;
	function onResize() {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(applyLayout, 120);
	}

	// Visible, muted or not: the strip's height changes, and with it the page's room
	$effect(() => {
		void [visible, muted, strip];
		untrack(updateStripVars);
	});
	let section: SectionId = 'home';
	let hits = 0;
	let restMs = 0;
	/** Where the user dropped it, as viewport fractions; overrides the section anchors */
	let placed: { fx: number; fy: number } | null = null;
	let clock = 0;
	// Release speed (px/s) above which a drag counts as a throw
	const THROW_SPEED = 1100;

	function bounds(): Bounds {
		// clientWidth excludes the scrollbar
		const top = strip ? navBottom + stripHeight() : NAV_H;
		return { width: document.documentElement.clientWidth, height: innerHeight, radius, top };
	}

	function anchor(a = baseAnchor()) {
		// Powered off it doesn't hover either
		if (reducedMotion || out()) return a;
		// Never perfectly still: a slow hover around the resting point (and, on a rocket ride,
		// dragged behind the page that rushes up)
		const x = a.x + Math.sin(clock * 0.7) * 5 + Math.sin(clock * 1.13 + 1.7) * 4;
		const y = a.y + Math.sin(clock * 1.1) * 6 + Math.sin(clock * 0.47 + 0.6) * 5 + rideLag;
		// Wherever it left from, the rocket and its flames stay on the screen
		return { x, y: rocketOut ? Math.min(y, lowest()) : y };
	}

	/** The lowest place where all of him shows, with the rocket under him while it is out */
	function lowest() {
		return innerHeight - (rocketOut ? size / 2 + launchTail : size * 0.45);
	}

	/** Top and left edge of the terminal's panel while it is open beside the page */
	function terminalEdge() {
		if (!$dockShown || strip || innerWidth < 1100) return null;
		// Layout position: the panel itself may still be sliding in
		const panel = document.querySelector<HTMLElement>('.terminal-dock');
		return panel && { left: panel.offsetLeft, top: panel.offsetTop };
	}

	function baseAnchor() {
		// A scene is directing it (leaving the stage, taking its place)
		if (sceneGoal) return sceneGoal;
		// Going to bed, or in it
		if (nap === 'bed') return bed;
		// Dodging the cursor
		if (dodgeGoal && !strip) return dodgeGoal;
		// Powered off and dropped: it stays where it fell, even on a phone
		if (powerOff && placed) {
			const pb = bounds();
			return { x: placed.fx * pb.width, y: placed.fy * pb.height };
		}
		// Phones: in the strip under the navbar, always (after a drag it goes back there)
		if (strip) return dock;
		const b = bounds();
		const margin = size / 2 + 12;
		const perch = terminalEdge();
		if (placed) {
			// Dropped against the bottom edge, he comes up until all of him shows
			const spot = {
				x: placed.fx * b.width,
				y: Math.min(placed.fy * b.height, lowest())
			};
			// Snow piles above the terminal too, and grows into snowmen: all that side is taken
			const covered =
				perch && spot.x > perch.left - radius && ($dockSnow || spot.y > perch.top - radius);
			if (!covered) return spot;
		}
		// The terminal is open on his side: he stands on its top edge, clear of it and of the text
		if (perch && (placed || anchors[section].side === 'right')) {
			if (!$dockSnow) return { x: b.width - margin - 56, y: perch.top - size * 0.4 };
			// It snows up there. The projects' title is beside it, so he goes across from that
			const y = NAV_H + size * 0.5;
			if (section === 'projects') return { x: margin, y };
			// Above the photo
			if (section === 'home') return { x: perch.left - margin, y };
			// Halfway between the bio and the terminal (about.css leaves the room), next to the title
			if (section === 'about') {
				const bio = document.querySelector('.about-rest')!.getBoundingClientRect().right;
				return { x: (bio + perch.left) / 2, y: Math.max(y, innerHeight * 0.38) };
			}
		}
		// His feet stay above the page's last line
		const floor = lowest() - 62;
		// Tablets leave no side margin: the bottom-right corner, the words are on the left
		if (innerWidth < 1100 && section !== 'contact') return { x: b.width - margin, y: floor };
		const a = anchors[section];
		const ceiling = section === 'contact' ? size * 0.43 : radius + 90;
		return {
			// On the right with room for what circles him
			x: a.side === 'right' ? document.documentElement.clientWidth - margin - 24 : margin,
			y: Math.min(floor, Math.max(NAV_H + ceiling, innerHeight * a.y))
		};
	}

	// Going to another place is a flight (see physics.ts). A soft spring with a speed cap holds it
	// there, and makes the short, sudden moves: dodging, taking its place in a scene
	let flight: Flight | null = null;
	/** The place it last set off for; null when something else has been moving it */
	let goal: Point | null = null;

	// Scrolling, the terminal opens and closes before or after the section changes. He waits for
	// the two to agree, or he would set off one way and turn back
	const betweenPlaces = () =>
		innerWidth >= 1100 &&
		performance.now() - lastScrollT < 600 &&
		$dockShown === $besideBio &&
		$besideBio !== (section === 'about');

	function setOff(to: Point) {
		if (goal && Math.hypot(to.x - goal.x, to.y - goal.y) < ARRIVED) return;
		goal = to;
		if (Math.hypot(to.x - body.x, to.y - body.y) < ARRIVED) return;
		flight = planFlight(body, to, bounds());
		if (out()) return;
		// It looks where it is going, and crouches before the leap
		engine?.lookAt(flight.dir.x * 500, flight.dir.y * 500);
		if (flight.wait > 0) engine?.bump(0.22);
	}

	/** Eyes back on the cursor, or on the visitor */
	function lookBack() {
		if (out()) return;
		const p = pointerAt ?? body;
		engine?.lookAt(
			lookReach(p.x - body.x, body.x, innerWidth),
			lookReach(p.y - body.y, body.y, innerHeight)
		);
	}

	const GLIDE_K = 30;
	const GLIDE_MAX = 2600; // px/s: about 1.1 s across the screen
	const ARRIVED = 40; // px
	// It talks only when nearly still: above these speeds the bubble hides and lines wait
	const TALK_SPEED = 90; // px/s, gliding
	const HELD_TALK_SPEED = 260; // px/s, while carried
	const QUIET_MS = 220; // still for this long before it speaks again
	let quietMs = 0;
	let lastDrag = 0;

	// Thrown and hurt, it lies there for a moment and complains, then flies back
	let bumped = 0; // hardest hit of this throw (px/s)
	let grounded = false;
	const GROUND_MS = 2600; // on the floor once it has come to rest: long enough to read it

	function onImpact(speed: number) {
		hits++;
		bumped = Math.max(bumped, speed);
		engine?.bump(Math.min(1, speed / 2500));
		engine?.setExpression(hits >= 3 || speed > 2600 ? 'dizzy' : 'worried');
	}

	function complain() {
		const c = parseLine(draw(own().hit ?? complaints[get(lang)]), 'angry');
		say(c.text, hits >= 3 || bumped > 2600 ? 'dizzy' : c.face);
	}

	// The shout trails the mascot: it closes SHOUT_FOLLOW of the gap per second, and never
	// moves faster than a share of the mascot's own speed (plus a gentle drift), so it
	// stays readable during a throw and doesn't sprint to catch up as the mascot stops
	const SHOUT_FOLLOW = 4;
	const SHOUT_DRIFT = 60; // px/s, so it still arrives when the mascot is nearly still
	const SHOUT_SPEED_SHARE = 0.8;
	let shoutX: number | null = null;
	let shoutY = 0;
	let shoutPhase = 0;

	// ── Where the bubble goes (words.ts): clear of him, of the texts and of the terminal ──
	const TEXTS = [
		'.hero :is(h1, .hero-role, .hero-typing, .btn, .hero-social, .hero-photo)',
		'.about :is(.about-lead, .about-rest, .about-terminal)',
		'.experience :is(header > *, .tl-card)',
		'.section-title, .skills-cats, .carousel-card.is-active, .carousel-nav',
		'.contact :is(h2, p, ul, footer > *)'
	].join();
	/** The line's size at each width the bubble may have; measured once per line */
	let sizes: { w: number; h: number }[] | null = null;
	let spot: Spot | null = null;
	let spotAt = 0;

	function lineSizes() {
		const probe = document.createElement('div');
		probe.className = 'mascot-bubble';
		probe.style.cssText = 'visibility: hidden; width: max-content';
		const p = document.createElement('p');
		p.textContent = runs.map((r) => r.text).join('');
		probe.append(p);
		document.body.append(probe);
		const found = [290, 250, 210, 180, 150].map((max) => {
			probe.style.maxWidth = `${max}px`;
			return { w: Math.ceil(probe.getBoundingClientRect().width), h: probe.offsetHeight };
		});
		probe.remove();
		return found;
	}

	/** The window changed, or the bubble's font arrived after its first line */
	const forgetSpot = () => (spot = sizes = null);

	/** What the bubble must not cover */
	function taken(): Box[] {
		const boxes: Box[] = [];
		const half = size * 0.36;
		if (guestShown) {
			const other = speaker === 'guest' ? body : guest;
			boxes.push({
				left: other.x - half,
				top: other.y - half,
				right: other.x + half,
				bottom: other.y + half
			});
		}
		// An open project covers the page: only its panel counts
		const panel = document.querySelector('.exp-panel');
		if (panel) return [...boxes, panel.getBoundingClientRect()];
		const perch = terminalEdge();
		if (perch)
			boxes.push({
				left: perch.left,
				top: $dockSnow ? 0 : perch.top,
				right: innerWidth,
				bottom: innerHeight
			});
		const range = document.createRange();
		for (const e of document.querySelectorAll(TEXTS)) {
			// A title's box is as wide as the page: its words are not
			range.selectNodeContents(e);
			const r = (e.matches('h1, h2, p') ? range : e).getBoundingClientRect();
			if (r.bottom > 0 && r.top < innerHeight) boxes.push(r);
		}
		return boxes;
	}

	function placeWords() {
		if (!bubbleEl || !speaking) return;
		if (traveling) {
			spot = null;
			return;
		}
		// At rest he hovers around his place: the words stay still
		const at = speaker === 'guest' ? guest : mode === 'docked' ? baseAnchor() : body;
		const now = performance.now();
		if (!spot || now - spotAt > 150) {
			spotAt = now;
			const avoid = taken();
			const around = {
				x: at.x,
				y: at.y,
				half: size * 0.36 + 4, // he hovers a little
				view: {
					left: 8,
					// The navbar floats a little lower at the top of the page; the × sticks out
					top: NAV_H + (section === 'home' ? 32 : 16),
					right: document.documentElement.clientWidth - 20,
					bottom: innerHeight - 8
				},
				avoid
			};
			const hidden = spot ? covered(spotBox(at, spot), avoid) : Infinity;
			// The page scrolls under it: it moves only for a place that is clearly better
			if (hidden > 0) {
				const next = findSpot(around, (sizes ??= lineSizes()));
				if (!spot || covered(spotBox(at, next), avoid) < hidden * 0.6) spot = next;
			}
		}
		const b = spotBox(at, spot!);
		bubbleEl.style.width = `${spot!.w}px`;
		bubbleEl.style.minHeight = `${spot!.h}px`;
		bubbleEl.style.transform = `translate3d(${b.left}px, ${b.top}px, 0)`;
	}

	function place(dt = 0) {
		el.style.transform = `translate3d(${body.x - size / 2}px, ${body.y - size / 2}px, 0)`;
		if (shoutEl) {
			const w = shoutEl.offsetWidth;
			const tx = Math.max(8, Math.min(innerWidth - w - 8, body.x - w / 2));
			const ty = Math.max(NAV_H + 8, body.y - size * 0.36 - shoutEl.offsetHeight - 6);
			if (shoutX === null) {
				shoutX = tx;
				shoutY = ty;
			} else {
				// On a rocket ride the text drifts after it slowly, so it stays easy to read
				const k = 1 - Math.exp(-(riding ? 1.2 : SHOUT_FOLLOW) * dt);
				let mx = (tx - shoutX) * k;
				let my = (ty - shoutY) * k;
				const share = riding ? 0.3 : SHOUT_SPEED_SHARE;
				const maxStep = (SHOUT_DRIFT + share * Math.hypot(body.vx, body.vy)) * dt;
				const len = Math.hypot(mx, my);
				if (len > maxStep) {
					mx *= maxStep / len;
					my *= maxStep / len;
				}
				shoutX += mx;
				shoutY += my;
			}
			shoutEl.style.transform = `translate3d(${shoutX}px, ${shoutY}px, 0)`;
			shoutEl.style.visibility = 'visible';
			// The wobble follows the mascot too: quick while it flies, a slow sway as it settles
			const share = riding ? 0.12 : Math.min(1, Math.hypot(body.vx, body.vy) / 1500);
			shoutPhase += dt * (3 + 22 * share);
			shoutEl.style.rotate = `${Math.sin(shoutPhase) * 6 * (0.3 + 0.7 * share)}deg`;
		} else shoutX = null;
		placeWords();
	}

	function updateQuiet(dtMs: number) {
		const speed = Math.hypot(body.vx, body.vy);
		let moving: boolean;
		if ((mode === 'flying' && !grounded) || mode === 'launching') moving = true;
		else if (mode === 'held') moving = speed > HELD_TALK_SPEED;
		// Lying where it fell: still, however far from its place
		else if (grounded) moving = false;
		else {
			const a = baseAnchor();
			moving = Math.hypot(a.x - body.x, a.y - body.y) > ARRIVED || speed > TALK_SPEED;
		}
		if (moving) {
			quietMs = 0;
			traveling = true;
			return;
		}
		if (!traveling) return;
		quietMs += dtMs;
		if (quietMs < QUIET_MS) return;
		traveling = false;
		if (queued) {
			const q = queued;
			queued = null;
			say(q.line, q.face);
		}
	}

	// ── Dodging: tapped too often in a row in a row, it tries to get out of the way; chased on, it
	// is worn out and runs from the cursor for a while (desktop only: on a phone it stays in its
	// strip). A small state machine: calm → dodge → flee → calm (after a rest) ──
	const DODGE_AT = 12; // taps in a row
	const FLEE_AFTER_HOPS = 5;
	let pointerAt: { x: number; y: number } | null = null;
	let dodgeGoal: { x: number; y: number } | null = null;
	type Evade = {
		until: number;
		hardEnd: number;
		reach: number;
		hopEvery: number;
		nextHop: number;
		flee: boolean;
		hops: number;
		lastSay: number;
	};
	let evade: Evade | null = null;

	// A line from a set, never the one just said: the chooser remembers what it said
	function sayFresh(id: string, lines: readonly string[], face: Expression = 'normal') {
		const c = chooser.choose([{ id, lines, weight: 1, face }]);
		if (c) sayRaw(c.raw, c.face);
	}

	// While it jumps about it can't use the speech bubble (that waits for it to stand still):
	// the lines are shouted, floating along with it, and fade after a moment
	let shoutTimer: ReturnType<typeof setTimeout> | undefined;
	function shoutFresh(id: string, lines: readonly string[], face: Expression) {
		const c = chooser.choose([{ id, lines, weight: 1, face }]);
		if (!c || muted || powerOff) return;
		const line = parseLine(c.raw, face);
		// The old bubble would sit there with stale text: it goes
		speaking = false;
		clearInterval(typeTimer);
		clearTimeout(hideTimer);
		engine?.setTalking(false);
		engine?.setExpression(line.face);
		shout = plain(fill(line.text));
		if (import.meta.env.DEV) devLog.push(shout);
		clearTimeout(shoutTimer);
		shoutTimer = setTimeout(() => {
			if (!riding && mode !== 'flying') shout = null;
		}, 2300);
	}

	function startEvade() {
		const now = performance.now();
		evade = {
			until: now + 5000,
			hardEnd: now + 30000,
			reach: 170,
			hopEvery: 800,
			nextHop: 0,
			flee: false,
			hops: 0,
			lastSay: now
		};
		shoutFresh('hop', dodgeLines[get(lang)].hop, 'worried');
	}

	function endEvade() {
		const flee = evade?.flee ?? false;
		evade = null;
		dodgeGoal = null;
		// A fresh start: it has run, the count of taps begins again
		tapStreak = 0;
		if (flee && !powerOff && !muted) sayFresh('calm', dodgeLines[get(lang)].calm, 'tired');
	}

	// The spot to jump to: the one furthest from the cursor among a dozen around the bot, at least a
	// good leap away; cornered, that is across the screen, past the cursor
	function dodgeSpot(from: { x: number; y: number }, away: number) {
		const b = bounds();
		const px = pointerAt!.x;
		const py = pointerAt!.y;
		let best = { x: from.x, y: from.y };
		let bestScore = -1;
		for (let i = 0; i < 14; i++) {
			const a = i === 0 ? away : away + (Math.random() - 0.5) * Math.PI * 1.8;
			const jump = size * (1.2 + Math.random() * 1);
			const x = Math.max(radius, Math.min(b.width - radius, from.x + Math.cos(a) * jump));
			const y = Math.max(b.top + radius, Math.min(b.height - radius, from.y + Math.sin(a) * jump));
			if (Math.hypot(x - from.x, y - from.y) < size * 0.8) continue;
			const score = Math.hypot(x - px, y - py);
			if (score > bestScore) {
				bestScore = score;
				best = { x, y };
			}
		}
		// Nothing far enough (a tiny window): the middle of the screen
		if (bestScore < 0) best = { x: b.width / 2, y: (b.top + b.height) / 2 };
		return best;
	}

	function updateEvade(now: number) {
		if (!evade) return;
		if (powerOff || muted || strip || now > evade.until || now > evade.hardEnd) {
			endEvade();
			return;
		}
		if (!pointerAt || mode !== 'docked' || dragging || now < evade.nextHop) return;
		const d = Math.hypot(body.x - pointerAt.x, body.y - pointerAt.y);
		if (d > evade.reach) return;
		const away =
			d > 1 ? Math.atan2(body.y - pointerAt.y, body.x - pointerAt.x) : Math.random() * 6.3;
		dodgeGoal = dodgeSpot({ x: body.x, y: body.y }, away);
		evade.nextHop = now + evade.hopEvery;
		evade.hops++;
		// Chased, the dodge lasts: every hop buys a few more seconds
		evade.until = Math.max(evade.until, now + (evade.flee ? 4000 : 3000));
		engine?.bump(0.45);
		const l = dodgeLines[get(lang)];
		// Chased a few times: it is worn out and runs for real
		if (!evade.flee && evade.hops >= FLEE_AFTER_HOPS) {
			evade.flee = true;
			evade.reach = 300;
			evade.hopEvery = 450;
			evade.until = now + 9000;
			// A run is short even if it is chased all along: at most 12 s
			evade.hardEnd = Math.min(evade.hardEnd, now + 12000);
			evade.lastSay = now;
			shoutFresh('flee', l.flee, 'angry');
		} else if (now - evade.lastSay > 2300) {
			evade.lastSay = now;
			shoutFresh(evade.flee ? 'flee' : 'hop', evade.flee ? l.flee : l.hop, 'worried');
		}
	}

	let raf = 0;
	let last = 0;
	function frame(time: number) {
		updateEvade(performance.now());
		const prev = last || time - 16;
		const dtMs = Math.min(time - prev, 50);
		last = time;
		const dt = dtMs / 1000;
		clock += dt;
		if (mode === 'flying') {
			// Fixed sub-steps keep the flight real-time even when frames are slow
			let hit = 0;
			for (let left = Math.min(time - prev, 120) / 1000; left > 0; left -= 1 / 120) {
				hit = Math.max(hit, step(body, Math.min(left, 1 / 120), bounds()));
			}
			if (hit > 500) onImpact(hit);
			restMs = isResting(body, bounds()) ? restMs + dtMs : 0;
			// Before it flies back it says what it thinks of the landing
			if (restMs > 700 && bumped && !grounded && !powerOff && !muted) {
				grounded = true;
				shout = null;
				complain();
			}
			if (restMs > 700 && powerOff) {
				// Powered off it can't fly back: it stays where it fell, lifeless
				const b = bounds();
				placed = { fx: body.x / b.width, fy: body.y / b.height };
				body.vx = body.vy = body.spin = 0;
				mode = 'docked';
			} else if (restMs > (grounded ? 700 + GROUND_MS : 700)) {
				mode = 'returning';
				grounded = false;
				bumped = 0;
				shout = null;
				// Unwind the spin by the shortest way round
				body.angle = Math.atan2(Math.sin(body.angle), Math.cos(body.angle));
				// Something said on the way beats the generic "back to my spot", but not the line
				// about being woken
				if (!queued || shaken) {
					const b = parseLine(draw(letGo(backLines[get(lang)])), 'normal');
					queued = { line: b.text, face: b.face };
				}
			}
		} else if (mode === 'held') {
			if (!muted && !out()) feelCarried(performance.now());
		} else if (mode === 'docked' || mode === 'returning') {
			if (nap === 'bed') bed.y = Math.min(lowest(), bed.y + SINK * dt);
			const held = goal && betweenPlaces() ? goal : null;
			const a = anchor(held ?? baseAnchor());
			let tilt = 0;
			if (sceneGoal || dodgeGoal || nap === 'bed') flight = goal = null;
			else if (!reducedMotion && !held) setOff(baseAnchor());
			if (reducedMotion) {
				body.x = a.x;
				body.y = a.y;
				body.vx = body.vy = 0;
			} else if (flight) {
				if (dt > 0) {
					flight.t += dt;
					const p = flightAt(flight, a);
					const vx = (p.x - body.x) / dt;
					// Leans a little into the start and against the braking
					tilt = Math.max(-0.05, Math.min(0.05, (vx - body.vx) / dt / 40000));
					body.vx = vx;
					body.vy = (p.y - body.y) / dt;
					body.x = p.x;
					body.y = p.y;
					// Eyes back on the visitor while it slows down, not once it has stopped
					if (!flight.looked && flight.t > flight.duration * 0.55) {
						flight.looked = true;
						lookBack();
					}
					if (flight.t >= flight.duration) flight = null;
				}
			} else {
				const k = mode === 'returning' ? 20 : GLIDE_K;
				const c = 2 * Math.sqrt(k);
				body.vx += ((a.x - body.x) * k - body.vx * c) * dt;
				body.vy += ((a.y - body.y) * k - body.vy * c) * dt;
				const v = Math.hypot(body.vx, body.vy);
				if (v > GLIDE_MAX) {
					body.vx *= GLIDE_MAX / v;
					body.vy *= GLIDE_MAX / v;
				}
				body.x += body.vx * dt;
				body.y += body.vy * dt;
			}
			// (a powered-off bot stays at the angle it fell at)
			if (!powerOff) body.angle += (tilt - body.angle) * (1 - Math.exp(-(flight ? 4 : 6) * dt));
			if (mode === 'returning' && !flight && Math.hypot(a.x - body.x, a.y - body.y) < ARRIVED) {
				mode = 'docked';
				hits = 0;
			}
		} else if (mode === 'launching') {
			// Straight up on the rocket, a little shaky, until it is off the screen
			launchT += dt;
			body.vy -= 2800 * dt;
			body.y += body.vy * dt;
			body.vx = Math.sin(launchT * 16) * 60;
			body.x += body.vx * dt;
			body.angle = Math.sin(launchT * 11) * 0.07;
			if (body.y < -(size / 2 + launchTail)) {
				const done = launchDone;
				launchDone = null;
				done?.();
			}
		} else if (mode === 'held' && performance.now() - lastDrag > 90) {
			// Held still: no pointer moves, so it is not moving either
			body.vx = body.vy = 0;
		}
		if (mode !== 'docked' && mode !== 'returning') flight = goal = null;
		// On a rocket ride it lags behind the page: the faster the page, the further back
		const lagTarget = riding ? Math.min(innerHeight * 0.28, scrollSpeed * 0.09) : 0;
		rideLag += (lagTarget - rideLag) * (1 - Math.exp(-dt * 3));
		updateQuiet(dtMs);
		// Round as it is, the Arancino sleeps on its side once it has sunk to the floor
		engine?.setLying(nap === 'bed' && character === 'arancino' && body.y >= lowest() - 1);
		if (visible) {
			place(dt);
			engine?.tick(dtMs, {
				// The engine leans him by his speed, for throws: at full strength a flight would end
				// in a swing from one side to the other
				vx: body.vx * (flight ? 0.35 : 1),
				vy: body.vy + (riding ? -2400 : 0),
				angle: body.angle
			});
			if (guestShown && guestEngine && guestEl) {
				// The newcomer settles beside the one on stage and stays there
				const gx = guestTargetX();
				const k = 24;
				const c = 2 * Math.sqrt(k);
				guest.vx += ((gx - guest.x) * k - guest.vx * c) * dt;
				guest.vy += ((guestTargetY() - guest.y) * k - guest.vy * c) * dt;
				const v = Math.hypot(guest.vx, guest.vy);
				if (v > GLIDE_MAX) {
					guest.vx *= GLIDE_MAX / v;
					guest.vy *= GLIDE_MAX / v;
				}
				guest.x += guest.vx * dt;
				guest.y += guest.vy * dt;
				guestEl.style.transform = `translate3d(${guest.x - size / 2}px, ${guest.y - size / 2}px, 0)`;
				guestEngine.tick(dtMs, { vx: guest.vx, vy: guest.vy, angle: 0 });
			}
			synthEngine?.tick(dtMs, { vx: 0, vy: 0, angle: 0 });
		}
		raf = requestAnimationFrame(frame);
	}

	// ── Pointer: click to talk, drag to carry, release to throw ──
	let pointerId = -1;
	let downX = 0;
	let downY = 0;
	let grabDX = 0;
	let grabDY = 0;
	let dragging = false;
	let samples: { x: number; y: number; t: number }[] = [];
	let lastRant = 0;

	function rant() {
		lastRant = performance.now();
		sayRaw(draw(own().angry ?? angryLines[get(lang)]), 'angry');
	}

	// Carried, he gets angry by degrees (carry.ts), and says so at each step
	const carry = createCarry();
	let mood: Mood = 0;
	function feelCarried(now: number) {
		const felt = carry.feel(body.vx, body.vy, now);
		if (felt > mood) {
			mood = felt;
			if (mood === 2) {
				engine?.setAngry(true);
				rant();
			} else {
				engine?.setExpression('worried');
				sayRaw(draw(carryLines[get(lang)].uneasy), 'worried');
			}
		} else if (mood === 2 && now - lastRant > 3200) rant();
	}

	function onPointerDown(e: PointerEvent) {
		if (e.button !== 0) return;
		pointerId = e.pointerId;
		(e.currentTarget as HTMLElement).setPointerCapture(pointerId);
		downX = e.clientX;
		downY = e.clientY;
		grabDX = body.x - e.clientX;
		grabDY = body.y - e.clientY;
		dragging = false;
		samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
	}

	function onPointerMove(e: PointerEvent) {
		if (e.pointerId !== pointerId) return;
		if (!dragging) {
			if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) return;
			dragging = true;
			mode = 'held';
			shaken = false;
			mood = 0;
			grounded = false;
			bumped = 0;
			shout = null;
			// The first rant waits until it is held still (see updateQuiet)
			traveling = true;
			quietMs = 0;
			queued = null;
			carry.lift(performance.now());
			if (!muted && !out()) {
				engine?.setExpression('wow');
				sayRaw(draw(carryLines[get(lang)].up), 'wow');
			}
		}
		const now = performance.now();
		lastDrag = now;
		samples.push({ x: e.clientX, y: e.clientY, t: now });
		while (samples.length > 2 && now - samples[0].t > 90) samples.shift();
		const first = samples[0];
		const span = Math.max(16, now - first.t) / 1000;
		body.vx = (e.clientX - first.x) / span;
		body.vy = (e.clientY - first.y) / span;
		// Shaken hard, a sleeper wakes up
		if (nap === 'bed' && Math.hypot(body.vx, body.vy) > THROW_SPEED) {
			wakeUp();
			shaken = true;
			mood = 2;
			lastRant = now;
			engine?.setAngry(true);
		}
		// Shaken about fast, it screams like when it is thrown; calmer again, the scream stops
		if (!muted && !out()) {
			const v = Math.hypot(body.vx, body.vy);
			if (v > THROW_SPEED && !shout) shout = plain(draw(shoutLines[get(lang)]));
			else if (v < THROW_SPEED * 0.35) shout = null;
		}
		const b = bounds();
		body.x = Math.max(radius, Math.min(b.width - radius, e.clientX + grabDX));
		body.y = Math.max(b.top + radius, Math.min(b.height - radius, e.clientY + grabDY));
	}

	function onPointerUp(e: PointerEvent) {
		if (e.pointerId !== pointerId) return;
		pointerId = -1;
		if (!dragging) {
			onTap();
			return;
		}
		dragging = false;
		// What it was about to say in the hand is stale once let go
		queued = null;
		// Put down angry, he stays red for a moment
		if (mood === 2) fume();
		else engine?.setAngry(false);
		shout = null;
		const MAX = 4500;
		const speed = Math.hypot(body.vx, body.vy);
		if (speed > MAX) {
			body.vx *= MAX / speed;
			body.vy *= MAX / speed;
		}
		// Carried gently it sleeps on, and sinks to the floor again; thrown, it wakes
		if (nap === 'bed') {
			if (speed < THROW_SPEED) {
				bed = { x: body.x, y: reducedMotion ? lowest() : body.y };
				body.vx = body.vy = 0;
				mode = 'docked';
				return;
			}
			wakeUp();
			shaken = true;
		}
		if (powerOff) {
			// Powered off it is a lifeless object: thrown, it tumbles and bounces like a ragdoll
			// (no scream, no complaints, no waking up) and stays where it ends up
			body.spin = (body.vx / radius) * 0.35;
			hits = 0;
			restMs = 0;
			mode = 'flying';
			return;
		}
		if (strip && !reducedMotion && speed < THROW_SPEED) {
			// Carried, not thrown: on a phone it never stays over the page, it goes back to the strip
			shout = null;
			body.vx = body.vy = 0;
			mode = 'returning';
			sayRaw(draw(letGo(backLines[get(lang)])), 'normal');
			return;
		}
		if (reducedMotion || speed < THROW_SPEED) {
			// Carried, not thrown: it stays where it was put
			shout = null;
			const b = bounds();
			placed = { fx: body.x / b.width, fy: body.y / b.height };
			body.vx = body.vy = 0;
			mode = 'docked';
			sayRaw(draw(letGo(placeLines[get(lang)])), 'happy');
			return;
		}
		body.spin = (body.vx / radius) * 0.35;
		hits = 0;
		restMs = 0;
		mode = 'flying';
		if (!muted) shout = plain(draw(shoutLines[get(lang)]));
	}

	// Taps in a row (each within 2.5 s of the last) end in a line of their own
	let tapStreak = 0;
	let calmTimer: ReturnType<typeof setTimeout> | undefined;
	let fuming = false;
	// Red and sparky, and it stays so for a few seconds after the last provocation
	function fume() {
		fuming = true;
		engine?.setAngry(true);
		clearTimeout(calmTimer);
		calmTimer = setTimeout(() => {
			fuming = false;
			if (!dragging) engine?.setAngry(false);
		}, 3600);
	}
	let lastTap = 0;
	let totalTaps = 0;

	function onTap() {
		engine?.bump(0.35);
		if (nap === 'bed' || (powerOff && !muted)) {
			wakeUp();
			sayRaw(draw(wakeLines[get(lang)]), 'wow');
			return;
		}
		if (muted) {
			muted = false;
			placed = null;
			setGag('none');
			store(MUTE_KEY, null);
			sayRaw(unmuteLine[get(lang)], 'shy');
			return;
		}
		const now = performance.now();
		// The streak also survives the chase: while it dodges or runs, the 2.5 s between taps isn't
		// counted (else the later milestones would be out of reach on desktop)
		tapStreak = evade !== null || now - lastTap < 2500 ? tapStreak + 1 : 1;
		lastTap = now;
		totalTaps++;
		// Twelve in a row: it tries to get out of the way
		if (!strip && !powerOff && tapStreak >= DODGE_AT && !evade) {
			startEvade();
			return;
		}
		const l = get(lang);
		const streakVariants = streakLines[l][tapStreak];
		if (streakVariants) {
			// Never the variant it said last time it got here
			const c = chooser.choose([
				{ id: `streak${tapStreak}`, lines: streakVariants, weight: 1, face: 'angry' }
			]);
			const streak = c!.line as (typeof streakVariants)[number];
			if (streak.anger) fume();
			say(streak.text, streak.face);
			if (tapStreak >= 14) tapStreak = 0;
			return;
		}
		// Between milestones, past the fifth tap, it has had enough; from the eighth on it stays
		// angry for as long as the taps keep coming
		if (tapStreak > 5) {
			if (tapStreak >= 8) fume();
			sayFresh('annoyed', own().annoyed ?? annoyedLines[l], 'angry');
			return;
		}
		const s = season();
		// The third tap always tells about the other bot, so nobody misses it
		if (totalTaps === 3) {
			sayRaw(draw(friendLines[l][character]), 'smug');
			return;
		}
		// Its own lines, curiosities and ideas anywhere; the section's lines for where it is
		chatter([
			{ id: 'click', lines: clickLines[l], weight: 3, face: 'happy' },
			...trivia(l),
			{ id: 'idea', lines: ideaLines[l], weight: 2, face: 'tired' },
			{ id: 'section', lines: sectionLines[l][section], weight: 3, face: 'happy' },
			{ id: 'hints', lines: konamiHints[l], weight: 1.2, face: 'wink' },
			{ id: 'friend', lines: friendLines[l][character], weight: 1, face: 'smug' },
			{ id: 'own', lines: own().click ?? [], weight: 14, face: 'happy' },
			{
				id: 'season',
				lines: s ? seasonLines[l][s] : [],
				weight: 2,
				face: s === 'night' ? 'sleepy' : 'happy'
			}
		]);
	}

	// ── Personality: it speaks up when left alone, and when you come back ──
	const IDLE_MS = 30000; // no interaction for this long
	const IDLE_GAP_MS = 45000; // and at most one such line per this
	const DOZE_MS = 75000; // no interaction for this long and it dozes off
	const BED_MS = 120000; // and this long it goes to bed on the floor
	let lastActivity = performance.now();
	let lastIdleLine = -IDLE_GAP_MS;

	function wakeUp() {
		nap = null;
		placed = null;
		setGag('none');
		engine?.setNightcap(false);
		engine?.setExpression('wow');
	}

	// Any sign of life: remember it, and wake up if it was dozing (in bed it takes a tap)
	function touch(now = performance.now()) {
		lastActivity = now;
		if (nap !== 'doze') return;
		nap = null;
		engine?.setExpression('wow');
		setTimeout(() => {
			if (!nap && !speaking && mode === 'docked') engine?.setExpression('normal');
		}, 1400);
	}
	let hiddenAt = 0;
	let idleTimer: ReturnType<typeof setInterval> | undefined;

	function onIdleCheck() {
		const now = performance.now();
		if (
			document.hidden ||
			!visible ||
			muted ||
			mode !== 'docked' ||
			traveling ||
			speaking ||
			swapping
		)
			return;
		if (out()) return;
		if (now - lastActivity > BED_MS) {
			nap = 'bed';
			bed = { x: body.x, y: reducedMotion ? lowest() : body.y };
			speaking = false;
			clearInterval(typeTimer);
			shout = null;
			engine?.setNightcap(true);
			engine?.setExpression('sleepy');
			return;
		}
		if (!nap && now - lastActivity > DOZE_MS) {
			nap = 'doze';
			engine?.setExpression('sleepy');
			return;
		}
		// Asleep: no chatter until something wakes it
		if (nap) return;
		if (dragging || now - lastActivity < IDLE_MS || now - lastIdleLine < IDLE_GAP_MS) return;
		lastIdleLine = now;
		const l = get(lang);
		chatter([
			...trivia(l),
			{ id: 'idea', lines: ideaLines[l], weight: 2, face: 'tired' },
			{ id: 'idle', lines: idleLines[l], weight: 3, face: 'wink' },
			{ id: 'section', lines: sectionLines[l][section], weight: 3, face: 'wink' },
			{ id: 'hints', lines: konamiHints[l], weight: 1.5, face: 'wink' },
			{ id: 'own', lines: own().idle ?? [], weight: 8, face: 'wink' }
		]);
	}

	function onActivity() {
		touch();
	}

	function onVisibility() {
		const now = performance.now();
		if (document.hidden) {
			hiddenAt = now;
			return;
		}
		touch(now);
		if (hiddenAt && now - hiddenAt > 60000 && visible && !muted && mode === 'docked')
			sayRaw(draw(backTabLines[get(lang)]), 'happy');
		hiddenAt = 0;
	}

	// ↑↑↓↓←→←→BA (outside text fields): it switches off, or the DJ duo comes on stage
	const KONAMI = [
		'arrowup',
		'arrowup',
		'arrowdown',
		'arrowdown',
		'arrowleft',
		'arrowright',
		'arrowleft',
		'arrowright',
		'b',
		'a'
	];
	let konamiKeys: string[] = [];

	function onKey(e: KeyboardEvent) {
		touch();
		const t = e.target as HTMLElement | null;
		if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
		konamiKeys = [...konamiKeys, e.key.toLowerCase()].slice(-KONAMI.length);
		if (konamiKeys.length < KONAMI.length || !konamiKeys.every((k, i) => k === KONAMI[i])) return;
		konamiKeys = [];
		triggerKonami();
	}

	// The code, typed on the keyboard or as the hidden terminal command `konami`
	function triggerKonami() {
		if (!visible || muted || out() || mode !== 'docked' || reducedMotion) return;
		// It switches off, or now and then a scene (never over another one)
		const pickScene = pick(KONAMI_SCENES);
		if (pickScene === 'daft' && engine && !swapping && !riding) {
			void runDaftPunk();
			return;
		}
		speaking = false;
		clearInterval(typeTimer);
		shout = null;
		setGag('off');
	}

	// The engine turns by distance / 500 px, so a bot docked at the right edge, with only a few pixels
	// to the cursor's right and a thousand to its left, could hardly look right. Measure each side
	// against the room the cursor has on that side (at least 60px), and the full turn is reachable
	// at the screen edge in both directions.
	function lookReach(delta: number, pos: number, size: number): number {
		const room = Math.max(60, Math.min(500, delta > 0 ? size - pos : pos));
		return (delta * 500) / room;
	}

	function onWindowPointerMove(e: PointerEvent) {
		touch();
		if (e.pointerType === 'mouse') pointerAt = { x: e.clientX, y: e.clientY };
		if (!out() && (!flight || flight.looked)) {
			engine?.lookAt(
				lookReach(e.clientX - body.x, body.x, innerWidth),
				lookReach(e.clientY - body.y, body.y, innerHeight)
			);
		}
		// In a scene everyone on stage follows the pointer; the synth keeps its tilt from above
		guestEngine?.lookAt(
			lookReach(e.clientX - guest.x, guest.x, innerWidth),
			lookReach(e.clientY - guest.y, guest.y, innerHeight)
		);
		synthEngine?.lookAt(e.clientX - synthAt.x, 250 + (e.clientY - synthAt.y) * 0.5);
	}

	// ── Page events: section in view, carousel and skills changes, terminal command ──
	// The section under the viewport centre is applied only once scrolling stops, so a
	// fast scroll or a jump from the navbar is one glide to the end, not a tour.
	let inView: SectionId = 'home';
	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	let scrollSpeed = 0; // px/s, smoothed
	let lastScrollY = 0;
	let lastScrollT = 0;
	// Below this the reader is browsing: follow the section at once
	const SLOW_SCROLL = 1400;

	function onScroll() {
		const now = performance.now();
		touch(now);
		const dt = now - lastScrollT;
		const instant = dt > 0 && dt < 400 ? (Math.abs(scrollY - lastScrollY) / dt) * 1000 : 0;
		scrollSpeed = scrollSpeed * 0.6 + instant * 0.4;
		lastScrollY = scrollY;
		lastScrollT = now;
		clearTimeout(settleTimer);
		settleTimer = setTimeout(settle, 280);
		if (riding && scrollY < 24) endRide();
	}

	function onSectionInView(id: SectionId) {
		inView = id;
		if (scrollSpeed < SLOW_SCROLL) settle();
	}

	function settle() {
		// The page stopped: the ride is over, wherever it got to. The speed is only measured
		// on scroll events, so it would stay at its last value after a flick (phones): reset it,
		// or a card comment waiting for a slow page would wait forever
		scrollSpeed = 0;
		if (riding) endRide();
		if (pendingCard !== null) tryCardComment();
		if (inView === section) return;
		section = inView;
		// Where he was put holds for the section he was put in (switched off, he stays down)
		if (!powerOff) placed = null;
		if (mode !== 'docked') return;
		// Leave first, talk on arrival: the line is queued until the glide ends
		const a = baseAnchor();
		if (!reducedMotion && Math.hypot(a.x - body.x, a.y - body.y) > ARRIVED) traveling = true;
		// A back-to-top quip is still pending: it is the one to hear on arrival
		if (performance.now() < quipUntil) return;
		const line = sectionLine(section);
		say(fill(line.text), line.face);
	}

	// Asked for by hand, the terminal takes his place: a word once he has moved over. When it opens
	// by itself beside the bio, the section's own line speaks
	async function onTerminalAsked() {
		if ($dockShown || !visible || out() || mode !== 'docked') return;
		const from = baseAnchor();
		await tick();
		const to = baseAnchor();
		if (Math.hypot(to.x - from.x, to.y - from.y) <= ARRIVED) return;
		if (!reducedMotion) traveling = true;
		sayRaw(draw(dockLines[get(lang)]), 'happy');
	}

	// Only a project the visitor opens (carousel or mosaic) gets a comment; while the
	// carousel turns on its own he stays quiet
	function onProjectOpen(e: Event) {
		const line = projectLines[get(lang)][(e as CustomEvent<string>).detail];
		if (!line || mode !== 'docked') return;
		sayRaw(draw([line]), 'wow');
	}

	function onProjectsView(e: Event) {
		const view = (e as CustomEvent<'grid' | 'carousel'>).detail;
		sayRaw(draw(projectsViewLines[get(lang)][view]), view === 'grid' ? 'wow' : 'happy');
	}

	// ── Back to top: a lift for a short hop, a rocket ride (and a scream) from far down ──
	let riding = false;
	/** The rocket is under him: from the start of a ride until a moment after its end */
	let rocketOut = false;
	let rideLag = 0;
	/** Until then the section's own line stays quiet, so the quip about the trip is heard */
	let quipUntil = 0;
	let rideTimer: ReturnType<typeof setTimeout> | undefined;

	function onBackToTop(e: Event) {
		if (!visible || !engine || riding || swapping || out() || mode !== 'docked') return;
		const from = (e as CustomEvent<{ from: number }>).detail.from;
		const l = get(lang);
		quipUntil = performance.now() + 5000;
		if (reducedMotion || from < innerHeight * 2) {
			sayRaw(draw(elevatorLines[l]), 'happy');
			return;
		}
		riding = rocketOut = true;
		launchTail = Math.round(size * 0.95);
		canvas.style.height = `${size + launchTail}px`;
		engine.setRocket(true);
		engine.setThrust(true);
		engine.bump(0.7);
		engine.setExpression('wow');
		engine.setTalking(true);
		if (!muted) shout = plain(draw(rideShouts[l]));
		// Safety net: the page may never report that it stopped
		rideTimer = setTimeout(endRide, 9000);
	}

	function endRide() {
		if (!riding) return;
		riding = false;
		quipUntil = performance.now() + 4000;
		clearTimeout(rideTimer);
		shout = null;
		engine?.setTalking(false);
		engine?.setThrust(false);
		// The rocket stays on a moment, then is gone
		setTimeout(() => {
			if (riding) return;
			// From here he may go back down to his place
			rocketOut = false;
			if (swapping) return;
			engine?.setRocket(false);
			canvas.style.height = '';
		}, 700);
		sayRaw(draw(rideEndLines[get(lang)]), 'dizzy');
	}

	// ── Experience cards: a comment on each as it passes the middle of the screen ──
	const seenCards = new Set<number>();
	let pendingCard: number | null = null;
	let cardRetry: ReturnType<typeof setTimeout> | undefined;
	let lastSayAt = 0;

	// A click on a card: a line about it, whether or not it has already been commented
	function onExperienceClick(e: Event) {
		const lines = experienceLines[get(lang)][(e as CustomEvent<number>).detail];
		if (!lines || !visible || muted || mode !== 'docked' || swapping) return;
		seenCards.add((e as CustomEvent<number>).detail);
		sayRaw(draw(lines), 'wink');
	}

	function onExperienceCard(e: Event) {
		pendingCard = (e as CustomEvent<number>).detail;
		tryCardComment();
	}

	function tryCardComment() {
		clearTimeout(cardRetry);
		const idx = pendingCard;
		if (idx === null || seenCards.has(idx) || !visible || muted) return;
		const lines = experienceLines[get(lang)][idx];
		// Left the section, or no lines for this card: nothing to say
		if (!lines || inView !== 'experience') {
			pendingCard = null;
			return;
		}
		// Not while it is busy, the page rushes by, or it has just spoken: try again shortly
		const busy =
			mode !== 'docked' ||
			swapping ||
			riding ||
			scrollSpeed >= SLOW_SCROLL ||
			performance.now() - lastSayAt < 2000;
		if (busy) {
			cardRetry = setTimeout(tryCardComment, 1200);
			return;
		}
		seenCards.add(idx);
		pendingCard = null;
		sayRaw(draw(lines), 'wink');
	}

	// Alive even when nobody is talking to it: a quick glance, a wink, then back to normal
	let glanceTimer: ReturnType<typeof setInterval> | undefined;

	function onGlance() {
		if (document.hidden || !visible || mode !== 'docked' || traveling || speaking) return;
		if (nap || swapping || riding || Math.random() < 0.4) return;
		engine?.setExpression(pick(GLANCES));
		setTimeout(() => {
			if (!speaking && !nap && mode === 'docked') engine?.setExpression('normal');
		}, 1400);
	}

	function onSkillsCategory(e: Event) {
		const key = (e as CustomEvent<keyof Translations | null>).detail;
		const l = get(lang);
		if (key === null) {
			sayRaw(draw(allSkillsLine[l]), 'star');
			return;
		}
		const n = skillCategories.find((c) => c.key === key)?.icons.length ?? 0;
		const own = categoryLines[l][key];
		const text = own ? draw(own).replace('{c}', String(n)) : categoryLine[l](get(t)[key], n);
		sayRaw(text, 'wow');
	}

	// ── Swapping bots: the new one flies in, they greet, the old one leaves on a rocket ──
	let guestEl: HTMLDivElement | undefined = $state();
	let guestCanvas: HTMLCanvasElement | undefined = $state();
	let guestShown = $state(false);
	let swapping = $state(false);
	let guestEngine: VoxelMascot | null = null;
	const guest = { x: 0, y: 0, vx: 0, vy: 0 };
	let guestSide = 1;
	let swapToken: object | null = null;
	let pendingSwap: CharacterId | null = null;
	let launchDone: (() => void) | null = null;
	let launchT = 0;
	let launchTail = 0;

	// ── Konami scene: the DJ duo (the swap's guest bot and flags are reused) ──
	let sceneGoal: { x: number; y: number } | null = null;
	let guestGoal: { x: number; y: number } | null = null;
	let sceneSwapped = $state(false);
	let beatTimer: ReturnType<typeof setInterval> | undefined;
	let synthEl: HTMLDivElement | undefined = $state();
	let synthCanvas: HTMLCanvasElement | undefined = $state();
	let synthEngine: VoxelMascot | null = null;
	const synthAt = { x: 0, y: 0 };
	let synthShown = $state(false);

	function sceneKit() {
		const token = {};
		swapToken = token;
		swapping = true;
		const alive = () => swapToken === token;
		const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
		const until = async (cond: () => boolean, max: number) => {
			const t0 = performance.now();
			while (alive() && !cond() && performance.now() - t0 < max) await wait(60);
		};
		const speak = async (raw: string, fallback: Expression, who: 'main' | 'guest', ms: number) => {
			await until(() => !traveling, 2500);
			if (!alive()) return;
			engine?.setTalking(false);
			guestEngine?.setTalking(false);
			speaker = who;
			sayRaw(raw, fallback);
			await wait(ms);
		};
		return { alive, wait, until, speak };
	}

	// Turi goes for a coffee; two helmeted bots arrive, play, and leave; Turi comes back
	async function runDaftPunk() {
		const { alive, wait, until, speak } = sceneKit();
		const L = sceneLines[get(lang)].daft;
		// Turi turns up as Thomas (silver), the Arancino as Guy-Man (gold); the other one joins
		const mine: ModelId = character === 'turi' ? 'thomas' : 'guyman';
		const other: ModelId = mine === 'thomas' ? 'guyman' : 'thomas';
		try {
			const { createVoxelMascot } = await import('./voxelEngine');
			if (!alive()) return;
			const home = baseAnchor();
			const gap = size * 0.62;
			// Phones: the stage is the centre of the screen below the strip (the lines are shown in the strip)
			const cx = strip
				? innerWidth / 2
				: Math.max(gap + size * 0.6, Math.min(innerWidth - gap - size * 0.6, home.x));
			// Low enough that their lines fit above them
			const cy = strip
				? (navBottom + stripHeight() + innerHeight) / 2
				: Math.min(innerHeight - size * 0.75, Math.max(home.y, NAV_H + size * 0.36 + 160));
			// It leaves by the nearest edge and comes back disguised from the same one
			const side = home.x > innerWidth / 2 ? 1 : -1;
			const offX = side > 0 ? innerWidth + size : -size;
			const gone = () => body.x < -size * 0.6 || body.x > innerWidth + size * 0.6;
			await speak(draw(L.leave), 'smug', 'main', 2200);
			if (!alive()) return;
			sceneGoal = { x: offX, y: cy };
			await until(gone, 3500);
			if (!alive()) return;
			speaking = false;

			// The duo: its own helmet on its side, the other helmet opposite
			sceneSwapped = true;
			engine?.setCharacter(mine);
			guest.x = side > 0 ? -size : innerWidth + size;
			guest.y = cy;
			guest.vx = guest.vy = 0;
			const mainSpot = { x: cx + side * gap, y: cy };
			guestGoal = { x: cx - side * gap, y: cy };
			guestShown = true;
			synthShown = true;
			await tick();
			if (!alive() || !guestCanvas || !guestEl) return abortSwap();
			guestEl.style.width = guestEl.style.height = `${size}px`;
			// The synth stands in front of them, a little lower: a voxel model of its own,
			// still (no hover), seen a little from above
			const W = size * 1.25;
			if (synthEl && synthCanvas) {
				synthEl.style.width = synthEl.style.height = `${W}px`;
				synthEl.style.transform = `translate3d(${cx - W / 2}px, ${cy + size * 0.32 - W / 2}px, 0)`;
				synthEngine = createVoxelMascot(synthCanvas, 'synth', true);
				synthAt.x = cx;
				synthAt.y = cy + size * 0.32;
				synthEngine.lookAt(0, 500);
				synthEngine.setExpression(pick(SYNTH_LEDS));
			}
			guestEngine = createVoxelMascot(guestCanvas, other, reducedMotion);
			guestEngine.setExpression('happy');
			sceneGoal = mainSpot;
			engine?.setExpression('smug');
			await until(
				() =>
					Math.hypot(guestGoal!.x - guest.x, guestGoal!.y - guest.y) < 30 &&
					Math.hypot(mainSpot.x - body.x, mainSpot.y - body.y) < 30,
				4500
			);
			if (!alive()) return;
			beatTimer = setInterval(() => {
				engine?.bump(0.22);
				guestEngine?.bump(0.22);
				synthEngine?.bump(0.12);
				synthEngine?.setExpression(pick(SYNTH_LEDS));
			}, 480);
			for (const [i, raw] of L.chat.entries()) {
				await speak(raw, 'happy', i % 2 === 0 ? 'guest' : 'main', 2600);
				if (!alive()) return;
			}
			speaking = false;
			clearInterval(beatTimer);

			// They leave; the synth fades out as they go
			if (synthEl) synthEl.style.opacity = '0';
			sceneGoal = { x: offX, y: cy };
			guestGoal = { x: side > 0 ? -size : innerWidth + size, y: cy };
			// Both off the screen before the guest is dropped, so nobody vanishes in plain sight
			await until(
				() => gone() && (guest.x < -size * 0.6 || guest.x > innerWidth + size * 0.6),
				4500
			);
			if (!alive()) return;
			guestShown = false;
			guestEngine?.dispose();
			guestEngine = null;
			guestGoal = null;

			// Turi again, without the helmet, as if nothing had happened
			engine?.setCharacter(character);
			sceneSwapped = false;
			sceneGoal = null;
			await until(() => !traveling, 4000);
			await wait(200);
			if (!alive()) return;
			speaker = 'main';
			sayRaw(draw(L.back), 'worried');
		} catch {
			/* whatever went wrong, endSwap puts everything back */
		}
		endSwap();
	}

	// Where the newcomer stands: beside the one on stage, on the side with room
	function guestTargetX() {
		if (guestGoal) return guestGoal.x;
		// In the strip there is no room beside it: the newcomer stands just below
		if (strip) return Math.min(innerWidth - radius, body.x + size * 0.45);
		return Math.max(radius, Math.min(innerWidth - radius, body.x + guestSide * size * 0.92));
	}
	const guestTargetY = () =>
		guestGoal ? guestGoal.y : strip ? navBottom + stripHeight() + size * 0.5 : body.y;

	function endSwap() {
		if (sceneSwapped) {
			engine?.setCharacter(character);
			sceneSwapped = false;
		}
		sceneGoal = guestGoal = null;
		synthShown = false;
		synthEngine?.dispose();
		synthEngine = null;
		clearInterval(beatTimer);
		guestEngine?.dispose();
		guestEngine = null;
		guestShown = false;
		engine?.setThrust(false);
		engine?.setRocket(false);
		canvas.style.height = '';
		speaker = 'main';
		swapping = false;
		swapToken = null;
		launchDone = null;
		shout = null;
		if (mode === 'launching') mode = 'docked';
	}

	function abortSwap() {
		endSwap();
		pendingSwap = null;
	}

	async function runSwap(to: CharacterId) {
		const token = {};
		swapToken = token;
		swapping = true;
		const lines = swapLines[get(lang)][to];
		const alive = () => swapToken === token;
		const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
		const until = async (cond: () => boolean, max: number) => {
			const t0 = performance.now();
			while (alive() && !cond() && performance.now() - t0 < max) await wait(60);
		};
		const speak = async (raw: string, fallback: Expression, who: 'main' | 'guest', ms: number) => {
			await until(() => !traveling, 2500);
			if (!alive()) return;
			engine?.setTalking(false);
			guestEngine?.setTalking(false);
			speaker = who;
			sayRaw(raw, fallback);
			await wait(ms);
		};
		try {
			const { createVoxelMascot } = await import('./voxelEngine');
			if (!alive()) return;
			// Arrives from the screen edge on its side
			guestSide = body.x > innerWidth / 2 ? -1 : 1;
			guest.x = guestSide > 0 ? innerWidth + size : -size;
			guest.y = body.y - size * 0.5;
			guest.vx = guest.vy = 0;
			guestShown = true;
			await tick();
			if (!alive() || !guestCanvas || !guestEl) return abortSwap();
			guestEl.style.width = guestEl.style.height = `${size}px`;
			guestEngine = createVoxelMascot(guestCanvas, to, reducedMotion);
			guestEngine.setExpression('happy');
			await until(() => Math.hypot(guestTargetX() - guest.x, guestTargetY() - guest.y) < 30, 2800);
			if (!alive()) return;

			// They greet each other
			engine?.setExpression('happy');
			engine?.bump(0.5);
			guestEngine.bump(0.5);
			guestEngine.lookAt(body.x - guest.x, 0);
			await speak(draw(lines.bye), 'happy', 'main', 2500);
			if (!alive()) return;
			await speak(draw(lines.hello), 'happy', 'guest', 2300);
			if (!alive()) return;

			// Rocket on, countdown, lift-off
			speaker = 'main';
			speaking = false;
			clearInterval(typeTimer);
			engine?.setTalking(false);
			guestEngine?.setTalking(false);
			launchTail = Math.round(size * 0.95);
			canvas.style.height = `${size + launchTail}px`;
			engine?.setRocket(true);
			engine?.bump(0.7);
			engine?.setExpression('worried');
			for (const n of ['3…', '2…', '1…']) {
				shout = n;
				await wait(520);
				if (!alive()) return;
			}
			engine?.setThrust(true);
			engine?.setExpression('star');
			shout = plain(draw(lines.go));
			await wait(450);
			if (!alive()) return;
			launchT = 0;
			body.vy = -80;
			mode = 'launching';
			await Promise.race([new Promise<void>((r) => (launchDone = r)), wait(5000)]);
			if (!alive()) return;

			// The newcomer takes the stage where it stands: same model, same spot
			body.x = guest.x;
			body.y = guest.y;
			body.vx = body.vy = body.angle = body.spin = 0;
			mode = 'docked';
			character = to;
			engine?.setCharacter(to);
			queued = null;
			hits = 0;
			endSwap();
		} catch {
			// Anything unexpected: just switch, without the show
			if (swapToken === token) {
				endSwap();
				character = to;
				engine?.setCharacter(to);
			}
		}
		if (pendingSwap && pendingSwap !== character) {
			const next = pendingSwap;
			pendingSwap = null;
			void runSwap(next);
		} else pendingSwap = null;
	}

	function onMascotSet(e: Event) {
		const id = (e as CustomEvent<CharacterId | 'off'>).detail;
		store(CHAR_KEY, id);
		if (nap === 'bed' || (powerOff && !muted)) wakeUp();
		if (id === 'off') {
			if (swapping) abortSwap();
			visible = false;
			return;
		}
		if (swapping) {
			pendingSwap = id;
			return;
		}
		const wasVisible = visible;
		visible = true;
		if (wasVisible && id === character) {
			sayRaw(draw(clickLines[get(lang)]), 'happy');
			return;
		}
		// Both bots on screen and motion allowed: they swap with a little show
		if (wasVisible && engine && !reducedMotion && mode === 'docked' && !riding) {
			void runSwap(id);
			return;
		}
		character = id;
		if (engine) engine.setCharacter(id);
		else void start(id); // it was saved as off: load three.js only now
		sayRaw(draw(clickLines[get(lang)]), 'happy');
	}

	let cancelled = false;
	let starting = false;
	let observer: IntersectionObserver | undefined;
	let colorObserver: MutationObserver | undefined;

	async function start(character: CharacterId) {
		if (starting) return;
		starting = true;
		try {
			const { createVoxelMascot } = await import('./voxelEngine');
			if (cancelled) return;
			engine = createVoxelMascot(canvas, character, reducedMotion);
			if (muted) setGag(pick(GAGS));
		} catch {
			visible = false; // no WebGL: no mascot
			return;
		}
		// Season, night and terminal palettes all land on body class/style
		colorObserver = new MutationObserver(() => engine?.refreshColors());
		colorObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
		observer = new IntersectionObserver(
			(entries) =>
				entries.forEach((entry) => {
					if (entry.isIntersecting) onSectionInView(entry.target.id as SectionId);
				}),
			{ rootMargin: '-45% 0px -45% 0px' }
		);
		for (const id of SECTIONS) {
			const s = document.getElementById(id);
			if (s) observer.observe(s);
		}
		raf = requestAnimationFrame(frame);
		setTimeout(greet, 900);
	}

	// The first line, said once (on a phone as soon as the strip is up, else when Turi has arrived)
	let greeted = false;
	function greet() {
		if (greeted) return;
		greeted = true;
		// Always the same first words, whatever the season: who it is, and that it is the guide
		const line = introLines[get(lang)];
		chooser.note(line.text, 'intro');
		say(fill(line.text), line.face);
	}

	// Dev only (stripped from the build): lets the browser tests read and set the state
	if (import.meta.env.DEV && typeof window !== 'undefined') {
		(window as unknown as Record<string, unknown>).__turi = {
			log: () => devLog.slice(),
			ids: () => idLog.join('\n'),
			state: () => ({
				tapStreak,
				evade: evade && { flee: evade.flee, hops: evade.hops },
				fuming,
				mode,
				x: Math.round(body.x),
				y: Math.round(body.y),
				size,
				powerOff,
				nap
			}),
			teleport: (x: number, y: number) => {
				placed = { fx: x / innerWidth, fy: y / innerHeight };
				body.x = x;
				body.y = y;
				body.vx = body.vy = 0;
			}
		};
	}

	onMount(() => {
		let shownLang = get(lang);
		const offLang = lang.subscribe((l) => {
			if (l === shownLang) return;
			shownLang = l;
			relang(l);
		});
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		muted = load(MUTE_KEY) === '1';
		const param = new URLSearchParams(location.search).get('mascot');
		const saved = param ?? load(CHAR_KEY);
		character = (CHARACTER_IDS as string[]).includes(saved ?? '') ? (saved as CharacterId) : 'turi';
		visible = saved !== 'off';

		applyLayout();
		// Fly in from the right edge (on a phone, straight into the strip)
		body.x = strip ? dock.x : innerWidth + size;
		body.y = strip ? -size : innerHeight * anchors.home.y;
		// Turi arrives last: once the page has opened and the hero has settled (see boot.ts).
		// three.js loads only then, so it never competes with the opening either.
		let arrival: ReturnType<typeof setTimeout> | undefined;
		void whenBooted().then(() => {
			// Fetch three.js while the hero is still arriving, so Turi enters on time
			if (visible) void import('./voxelEngine').catch(() => {});
			arrival = setTimeout(() => {
				if (cancelled) return;
				// The strip has room for words before three.js is there: it doesn't stay blank
				if (strip && visible) setTimeout(greet, 400);
				// Saved as off: three.js loads only if the terminal brings the mascot back
				if (visible) void start(character);
			}, 1500);
		});

		window.addEventListener('resize', onResize);
		window.addEventListener('resize', forgetSpot);
		document.fonts.addEventListener('loadingdone', forgetSpot);
		window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('project-open', onProjectOpen);
		window.addEventListener('skills-category', onSkillsCategory);
		window.addEventListener('projects-view', onProjectsView);
		window.addEventListener('terminal-open', onTerminalAsked);
		window.addEventListener('back-to-top', onBackToTop);
		window.addEventListener('mascot-konami', triggerKonami);
		window.addEventListener('experience-card', onExperienceCard);
		window.addEventListener('experience-click', onExperienceClick);
		glanceTimer = setInterval(onGlance, 7000);
		window.addEventListener('mascot-set', onMascotSet);
		window.addEventListener('keydown', onKey);
		window.addEventListener('pointerdown', onActivity, { passive: true });
		document.addEventListener('visibilitychange', onVisibility);
		idleTimer = setInterval(onIdleCheck, 4000);
		return () => {
			offLang();
			clearTimeout(arrival);
			cancelled = true;
			clearTimeout(resizeTimer);
			window.removeEventListener('resize', onResize);
			window.removeEventListener('resize', forgetSpot);
			document.fonts.removeEventListener('loadingdone', forgetSpot);
			document.documentElement.style.removeProperty('--turi-strip');
			swapToken = null;
			guestEngine?.dispose();
			clearInterval(idleTimer);
			cancelAnimationFrame(raf);
			clearInterval(typeTimer);
			clearTimeout(hideTimer);
			clearTimeout(settleTimer);
			observer?.disconnect();
			colorObserver?.disconnect();
			engine?.dispose();
			window.removeEventListener('pointermove', onWindowPointerMove);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('project-open', onProjectOpen);
			window.removeEventListener('skills-category', onSkillsCategory);
			window.removeEventListener('projects-view', onProjectsView);
			window.removeEventListener('terminal-open', onTerminalAsked);
			window.removeEventListener('back-to-top', onBackToTop);
			window.removeEventListener('mascot-konami', triggerKonami);
			window.removeEventListener('experience-card', onExperienceCard);
			window.removeEventListener('experience-click', onExperienceClick);
			clearInterval(glanceTimer);
			clearTimeout(cardRetry);
			clearTimeout(rideTimer);
			clearTimeout(calmTimer);
			window.removeEventListener('mascot-set', onMascotSet);
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('pointerdown', onActivity);
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});
</script>

<div
	class="mascot"
	class:is-hidden={!visible}
	class:is-busy={swapping}
	class:in-disguise={sceneSwapped}
	bind:this={el}
>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{#if nap}
		<span class="mascot-zzz" aria-hidden="true"><b>z</b><b>z</b><b>z</b></span>
	{/if}
	<button
		class="mascot-hit"
		aria-label={$lang === 'it'
			? 'Mascotte: clicca per farla parlare, trascinala per lanciarla'
			: 'Mascot: click to talk, drag to throw'}
		onpointerdown={onPointerDown}
		onpointermove={onPointerMove}
		onpointerup={onPointerUp}
		onpointercancel={onPointerUp}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				onTap();
			}
		}}
	></button>
</div>

{#if guestShown}
	<div class="mascot mascot-guest" bind:this={guestEl}>
		<canvas bind:this={guestCanvas} aria-hidden="true"></canvas>
	</div>
{/if}

{#if synthShown}
	<div class="mascot-synth" bind:this={synthEl} aria-hidden="true">
		<canvas bind:this={synthCanvas}></canvas>
	</div>
{/if}

{#if visible && shout}
	<div class="mascot-shout" bind:this={shoutEl} aria-hidden="true">{shout}</div>
{/if}

{#if strip && visible}
	<div class="mascot-strip" class:is-muted={muted} bind:this={stripEl}>
		<span class="mascot-dock" aria-hidden="true"></span>
		<div class="mascot-say {fit}" class:is-dim={!speaking}>
			{#if muted}
				<p class="mascot-hint">
					{$lang === 'it'
						? 'Turi è in silenzio. Toccalo per riattivarlo.'
						: 'Turi is muted. Tap him to bring him back.'}
				</p>
			{:else if !runs.length}
				<p class="mascot-hint">
					{$lang === 'it' ? 'Un attimo, assemblo i cubetti…' : 'One sec, assembling my cubes…'}
				</p>
			{:else}
				<!-- The typed text is for the eyes; screen readers get the whole line once -->
				<p aria-hidden="true">
					{#each typedRuns as r}{#if r.bold}<strong>{r.text}</strong>{:else}{r.text}{/if}{/each}
				</p>
				<p class="mascot-sr" aria-live="polite">{runs.map((r) => r.text).join('')}</p>
				<button class="mascot-mute" aria-label={$lang === 'it' ? 'Zittisci' : 'Mute'} onclick={mute}
					>×</button
				>
			{/if}
		</div>
	</div>
{/if}

{#if visible && speaking && !muted && !strip}
	<div class="mascot-bubble" class:is-away={traveling} bind:this={bubbleEl}>
		<p>
			{#each typedRuns as r}{#if r.bold}<strong>{r.text}</strong>{:else}{r.text}{/if}{/each}
		</p>
		<button class="mascot-mute" aria-label={$lang === 'it' ? 'Zittisci' : 'Mute'} onclick={mute}
			>×</button
		>
	</div>
{/if}
