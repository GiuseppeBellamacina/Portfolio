<script lang="ts">
	// What happens around Turi: two small canvases that follow him, one behind his body and one in
	// front, so what circles him passes on both sides, and one as big as the window for the dust he
	// leaves on his way. Each section has its own thing; clicks, throws
	// and terminal commands add theirs.
	import { onMount } from 'svelte';
	import { reducedMotion } from '$lib/site';
	import { PLACES } from '../space/journey';

	let back: HTMLCanvasElement;
	let front: HTMLCanvasElement;
	let trail: HTMLCanvasElement;
	/** A grain of dust, in window coordinates: it stays where he left it */
	interface Dot {
		x: number;
		y: number;
		vx: number;
		vy: number;
		age: number;
		life: number;
		r: number;
	}

	onMount(() => {
		if (reducedMotion()) return;
		const layers = [back, front];
		const pens = layers.map((c) => c.getContext('2d')!);
		const ctx = pens[0];
		const wake = trail.getContext('2d')!;
		/** The part of the window that has dust on it: left, top, right, bottom */
		let dusty: [number, number, number, number] | null = null;
		const sweep = () => {
			if (dusty) wake.clearRect(dusty[0], dusty[1], dusty[2] - dusty[0], dusty[3] - dusty[1]);
			dusty = null;
		};
		const fit = () => {
			trail.width = innerWidth;
			trail.height = innerHeight;
		};
		fit();
		addEventListener('resize', fit);
		/** Lower on a tilted orbit is nearer to us than he is */
		const near = (angle: number) => pens[Math.sin(angle) > 0 ? 1 : 0];
		const mix = PLACES.map(() => 0);
		let dots: Dot[] = [];
		let rings: { age: number; big: boolean }[] = [];
		let color = '';
		let sel = -1;
		let raf = 0;
		let last = 0;
		let px = 0;
		let py = 0;
		let seen = false;
		let time = 0;
		let box = 0;
		let muted = false;
		let slow = 0;
		let swarm = 0;

		const readTheme = () => {
			color = getComputedStyle(document.body).getPropertyValue('--primary-rgb').trim();
			try {
				muted = localStorage.getItem('portfolio-mascot-muted') === '1';
			} catch {
				/* storage blocked */
			}
		};
		const ring = (big: boolean) => () => rings.length < 6 && rings.push({ age: 0, big });
		const small = ring(false);
		const big = ring(true);
		const onTap = (e: PointerEvent) => (e.target as HTMLElement).closest?.('.mascot-hit') && big();
		const onCategory = (e: Event) => (sel = (e as CustomEvent).detail === null ? -1 : 1);
		addEventListener('sky-pulse', small);
		addEventListener('project-open', big);
		addEventListener('pointerdown', onTap);
		addEventListener('skills-category', onCategory);

		const tick = (now: number) => {
			raf = requestAnimationFrame(tick);
			const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
			last = now;
			if (document.hidden) return;
			time += dt;
			const turi = document.querySelector<HTMLElement>('.mascot:not(.mascot-guest)');
			// No transform yet: he is still loading and has no place on the page.
			// In disguise he is one of the Daft Punk: these are Turi's things, not theirs
			if (!turi?.style.transform || turi.matches('.is-hidden, .in-disguise')) {
				for (const c of layers) c.style.opacity = '0';
				sweep();
				dots = [];
				seen = false;
				return;
			}
			if ((slow += dt) > 0.6 || !color) {
				slow = 0;
				readTheme();
				const line = innerHeight * 0.45;
				here = PLACES.reduce(
					(b, id, i) =>
						(document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) <= line ? i : b,
					0
				);
			}
			const r = turi.getBoundingClientRect();
			const size = r.width;
			const phone = innerWidth < 768;
			const want = Math.round(size * (phone ? 1.3 : 2.2));
			const dpr = Math.min(devicePixelRatio, 2);
			if (want !== box) {
				box = want;
				for (const c of layers) {
					c.style.width = `${box}px`;
					c.style.height = `${box}px`;
					c.width = box * dpr;
					c.height = box * dpr;
				}
			}
			const cx = r.left + size / 2;
			const cy = r.top + size / 2;
			if (!seen) {
				seen = true;
				px = cx;
				py = cy;
			}
			const vx = dt ? (cx - px) / dt : 0;
			const vy = dt ? (cy - py) / dt : 0;
			px = cx;
			py = cy;
			for (const c of layers) {
				c.style.opacity = muted ? '0' : '1';
				c.style.transform = `translate(${cx - box / 2}px, ${cy - box / 2}px)`;
			}
			mix.forEach((m, i) => (mix[i] = m + ((i === here ? 1 : 0) - m) * Math.min(1, dt * 3)));

			for (const p of pens) {
				p.setTransform(dpr, 0, 0, dpr, (box * dpr) / 2, (box * dpr) / 2);
				p.clearRect(-box / 2, -box / 2, box, box);
			}
			sweep();
			if (muted) {
				dots = [];
				return;
			}
			// Everything below is in shares of his box; on phones the strip leaves less room
			const u = phone ? size * 0.85 : size;
			const ink = (a: number) => `rgba(${color}, ${a})`;
			const dot = (x: number, y: number, rad: number, a: number, pen = ctx) => {
				pen.fillStyle = ink(a);
				pen.beginPath();
				pen.arc(x, y, Math.max(rad, 0.1), 0, 7);
				pen.fill();
			};
			/** Draws on both layers in a plane leaning by `lean`. His body sits a little below the
			 * middle of his box: `down` is how far below it the plane crosses him */
			const tilted = (lean: number, down: number, draw: () => void) => {
				for (const p of pens) {
					p.save();
					p.translate(0, u * down);
					p.rotate(lean);
				}
				draw();
				for (const p of pens) p.restore();
			};
			/** An orbit: its far half behind him, its near half in front */
			const orbit = (rx: number, ry: number, width: number, a: number) =>
				pens.forEach((p, k) => {
					p.strokeStyle = ink(a);
					p.lineWidth = width;
					p.beginPath();
					p.ellipse(0, 0, rx, ry, 0, k ? 0 : Math.PI, k ? Math.PI : 2 * Math.PI);
					p.stroke();
				});
			/** `make` gives the place around him */
			const spawn = (n: number, make: () => Omit<Dot, 'age'>) => {
				if (dots.length >= 120 || Math.random() >= n * dt) return;
				const d = make();
				// Somewhere along the way he made since the last frame, or fast flights leave clumps
				const ago = Math.random() * dt;
				dots.push({ ...d, age: 0, x: d.x + cx - vx * ago, y: d.y + cy - vy * ago });
			};
			const speed = Math.hypot(vx, vy);
			const [home, about, exp, proj, skills, contact] = mix as [
				number,
				number,
				number,
				number,
				number,
				number
			];

			// Home: a small moon on a thin orbit
			if (home > 0.02)
				tilted(-0.28, 0.09, () => {
					orbit(u * 0.48, u * 0.13, 1, 0.35 * home);
					for (let k = 13; k >= 0; k--) {
						const a = time * 0.9 - k * 0.07;
						dot(
							Math.cos(a) * u * 0.48,
							Math.sin(a) * u * 0.13,
							u * (k ? 0.012 : 0.026),
							home * (k ? 0.5 * (1 - k / 14) : 1),
							near(a)
						);
					}
				});
			// About: still water under him, stirred by every command
			if (about > 0.02)
				for (let k = 0; k < 3; k++) {
					const f = (time * 0.22 + k / 3) % 1;
					ctx.strokeStyle = ink(0.5 * about * (1 - f));
					ctx.lineWidth = 1.5;
					ctx.beginPath();
					ctx.ellipse(0, u * 0.36, u * (0.12 + 0.42 * f), u * (0.03 + 0.11 * f), 0, 0, 7);
					ctx.stroke();
				}
			// Experience: dust of the nebula streaming upward past him
			if (exp > 0.3)
				spawn(26, () => ({
					x: (Math.random() - 0.5) * u * 0.8,
					y: u * 0.42,
					vx: 0,
					vy: -u * (0.18 + Math.random() * 0.25),
					life: 2.4,
					r: 0.6 + Math.random() * 1.5
				}));
			// Projects: a soft pad of light, like a stage
			if (proj > 0.02) {
				ctx.save();
				ctx.translate(0, u * 0.38);
				ctx.scale(1, 0.26);
				const g = ctx.createRadialGradient(0, 0, 0, 0, 0, u * 0.44);
				g.addColorStop(0, ink(0.6 * proj));
				g.addColorStop(1, ink(0));
				ctx.fillStyle = g;
				ctx.fillRect(-u / 2, -u / 2, u, u);
				ctx.restore();
				if (proj > 0.5)
					spawn(9, () => ({
						x: (Math.random() - 0.5) * u * 0.6,
						y: u * 0.38,
						vx: 0,
						vy: -u * 0.12,
						life: 1.8,
						r: 1.1
					}));
			}
			// Skills: his own little cluster, livelier when a category is picked
			if (skills > 0.02)
				tilted(0.2, 0.09, () => {
					swarm += dt * (sel > 0 ? 2.4 : 1);
					for (let k = 0; k < 14; k++) {
						const a = swarm * (0.35 + (k % 3) * 0.12) + k * 2.618;
						const rad = u * (0.45 + 0.07 * Math.sin(k * 2.1 + time * 0.5));
						const lift = Math.sin(k * 1.7) * u * 0.22;
						dot(
							Math.cos(a) * rad,
							Math.sin(a) * rad * 0.34 + lift,
							1.6 + (k % 4) * 0.6,
							0.85 * skills,
							near(a)
						);
					}
				});
			// Contact: a small disc of light turns around him, like the one around the black hole:
			// quicker and whiter on the inside, brighter on the side that comes towards us. Round his
			// waist, clear of his face
			if (contact > 0.02)
				tilted(-0.27, 0.26, () => {
					for (let k = 0; k < 7; k++)
						orbit(
							u * (0.4 + 0.03 * k),
							u * (0.1 + 0.0075 * k),
							u * 0.01,
							(0.42 - 0.05 * k) * contact
						);
					for (let k = 0; k < 26; k++) {
						// not in step with the angle, or the streaks would line up in a spiral
						const f = (k * 0.7549) % 1;
						const rad = u * (0.4 + 0.2 * f);
						const a = (k * 2.4 + (time * 1.1) / Math.pow(1 + 0.5 * f, 1.5)) % (2 * Math.PI);
						const pen = near(a);
						const light = contact * (0.62 - 0.38 * Math.cos(a)) * (1 - 0.55 * f);
						for (const [style, width] of [
							[ink(light), 0.012],
							[`rgba(255, 255, 255, ${light * (1 - f) * 0.9})`, 0.006]
						] as const) {
							pen.strokeStyle = style;
							pen.lineWidth = u * width;
							pen.beginPath();
							pen.ellipse(0, 0, rad, rad * 0.25, 0, a - 0.5, a);
							pen.stroke();
						}
					}
				});
			// Flying or thrown: a tail of light, whatever the section, thinner as he slows down
			const rush = Math.min(1, (speed - 150) / 700);
			if (rush > 0)
				for (let k = 0; k < 3; k++)
					spawn(60 * rush, () => ({
						x: (Math.random() - 0.5) * u * 0.3,
						y: (Math.random() - 0.5) * u * 0.3,
						vx: vx * 0.05,
						vy: vy * 0.05,
						life: 0.7,
						r: 1.5 + Math.random() * 2
					}));

			dots = dots.filter((d) => (d.age += dt) < d.life);
			for (const d of dots) {
				d.x += d.vx * dt;
				d.y += d.vy * dt;
				const f = d.age / d.life;
				const rad = d.r * (1 - f * 0.5);
				dot(d.x, d.y, rad, Math.sin(Math.min(1, f * 1.15 + 0.1) * 3.14) * 0.8, wake);
				dusty = dusty
					? [
							Math.min(dusty[0], d.x - 5),
							Math.min(dusty[1], d.y - 5),
							Math.max(dusty[2], d.x + 5),
							Math.max(dusty[3], d.y + 5)
						]
					: [d.x - 5, d.y - 5, d.x + 5, d.y + 5];
			}
			// The canvas is tighter on phones: the rings end before its edge
			const spread = phone ? 0.42 : 0.7;
			rings = rings.filter((s) => (s.age += dt) < 0.9);
			for (const s of rings) {
				const f = 1 - Math.pow(1 - s.age / 0.9, 3);
				ctx.strokeStyle = ink((1 - f) * 0.9);
				ctx.lineWidth = 1 + 3 * (1 - f);
				ctx.beginPath();
				if (s.big) ctx.arc(0, 0, u * (0.3 + spread * f), 0, 7);
				else
					ctx.ellipse(0, u * 0.36, u * (0.15 + (spread + 0.1) * f), u * (0.04 + 0.2 * f), 0, 0, 7);
				ctx.stroke();
			}
		};
		let here = 0;
		raf = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(raf);
			removeEventListener('resize', fit);
			removeEventListener('sky-pulse', small);
			removeEventListener('project-open', big);
			removeEventListener('pointerdown', onTap);
			removeEventListener('skills-category', onCategory);
		};
	});
</script>

<canvas bind:this={trail} aria-hidden="true"></canvas>
<canvas bind:this={back} aria-hidden="true"></canvas>
<canvas class="front" bind:this={front} aria-hidden="true"></canvas>

<style>
	canvas {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 9998;
		pointer-events: none;
		transition: opacity 0.4s;
	}
	/* Over his body (10000), under what he says */
	.front {
		z-index: 10001;
	}
	:global(body.nav-menu-open) canvas {
		visibility: hidden;
	}
</style>
