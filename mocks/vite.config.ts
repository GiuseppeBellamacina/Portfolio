// Design mockups, outside the site's build. Run:  bunx vite mocks   then open /?m=a, /?m=b or /?m=c
// `bunx vite build mocks --mode a` writes a self-contained page to mocks/dist/a
import { svelte } from '@sveltejs/vite-plugin-svelte';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';
import { readFileSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vite';

const here = import.meta.dirname;
const site = resolve(here, '..');
const shared = (f: string) => resolve(here, 'shared', f);

// The real components, dressed with the mockups' styles: [file that imports, what it imports, replacement]
const SWAPS: [string, string, string][] = [
	['Skills.svelte', './skills.css', shared('skills.css')],
	['Skills.svelte', './skillsConstellation', shared('noConstellation.ts')],
	['Terminal.svelte', './terminal.css', shared('terminal.css')],
	['Terminal.svelte', './terminalData', shared('terminalData.ts')]
];

function realComponents(): Plugin {
	return {
		name: 'mock-real-components',
		enforce: 'pre',
		resolveId(source, importer) {
			const from = importer ? basename(importer.split('?')[0]!) : '';
			return SWAPS.find(([file, what]) => file === from && what === source)?.[2];
		}
	};
}

// Published pages can't use absolute paths, so the build puts the images inside the code
function inlineImages(): Plugin {
	const dataUri = async (path: string) => {
		const file = resolve(site, 'static' + path);
		if (path.endsWith('.svg'))
			return `data:image/svg+xml;base64,${readFileSync(file).toString('base64')}`;
		const width = path.includes('/projects/') ? 900 : path.includes('profile') ? 480 : 112;
		const out = await sharp(file)
			.resize({ width, withoutEnlargement: true })
			.webp({ quality: 74 })
			.toBuffer();
		return `data:image/webp;base64,${out.toString('base64')}`;
	};
	const replaceAll = async (code: string, re: RegExp, path: (m: RegExpMatchArray) => string) => {
		let out = '';
		let at = 0;
		for (const m of code.matchAll(re)) {
			out += code.slice(at, m.index) + m[0].replace(m[1]!, await dataUri(path(m)));
			at = m.index + m[0].length;
		}
		return out + code.slice(at);
	};
	return {
		name: 'mock-inline-images',
		apply: 'build',
		enforce: 'pre',
		async transform(code, id) {
			if (!/\.(ts|svelte)$/.test(id) || id.includes('node_modules')) return;
			if (id.endsWith('skillsData.ts'))
				return replaceAll(code, /icon: '([^']+)'/g, (m) => `/assets/icons/${m[1]}`);
			if (id.endsWith('Skills.svelte'))
				return code.replace('src="/assets/icons/{icon.icon}"', 'src={icon.icon}');
			return replaceAll(
				code,
				/['"](\/(?:assets|experience_logos)\/[\w./-]+\.(?:webp|jpeg|png|svg))['"]/g,
				(m) => m[1]!
			);
		}
	};
}

// The site's CSS asks for /fonts/...: a relative path lets Vite ship the files with the page
function relativeFonts(): Plugin {
	return {
		name: 'mock-relative-fonts',
		apply: 'build',
		enforce: 'pre',
		transform(code, id) {
			const file = id.split('?')[0]!;
			if (!file.endsWith('.css') || !code.includes("url('/fonts/")) return;
			const fonts = relative(dirname(file), resolve(site, 'static/fonts')).replaceAll('\\', '/');
			return code.replaceAll("url('/fonts/", `url('./${fonts}/`);
		}
	};
}

const ABOUT: Record<string, [string, string]> = {
	a: [
		'Mockup A: Traversata',
		'Primo dei tre mockup per il redesign di un portfolio. Lo scroll guida un volo continuo dalla galassia al buco nero. Il terminale sta in un pannello laterale e la linea temporale ha due scie intrecciate.'
	],
	b: [
		'Mockup B: Zoom cosmico',
		'Secondo dei tre mockup per il redesign di un portfolio. Il primo scroll fa partire un decollo automatico, poi si scende di scala dalla galassia a un pianeta. Le esperienze sono pianeti in orbita e il terminale è una barra in basso.'
	],
	c: [
		'Mockup C: Costellazione',
		'Terzo dei tre mockup per il redesign di un portfolio. Un solo cielo, le cui stelle formano una rete neurale, due rami per studi e lavoro e un disegno per ogni gruppo di competenze. Il terminale è al centro della pagina.'
	]
};

// Title and description of the published page
function pageHead(mode: string): Plugin {
	return {
		name: 'mock-page-head',
		apply: 'build',
		transformIndexHtml: (html) => {
			const [title, search] = ABOUT[mode] ?? ABOUT.a!;
			return html.replace(
				/<title>.*<\/title>/,
				`<title>${title}</title>\n\t\t<meta name="claude:search" content="${search}" />`
			);
		}
	};
}

export default defineConfig(({ mode, command }) => ({
	root: here,
	base: './',
	// Its own cache: sharing the site's breaks a dev server already running
	cacheDir: resolve(here, 'dist/.vite'),
	publicDir: command === 'serve' ? resolve(site, 'static') : false,
	plugins: [
		realComponents(),
		inlineImages(),
		relativeFonts(),
		pageHead(mode),
		svelte(),
		wgslVitePlugin({ minify: true })
	],
	resolve: {
		alias: { $lib: resolve(site, 'src/lib'), '$app/environment': shared('environment.ts') }
	},
	define: { __MOCK__: JSON.stringify(command === 'build' ? mode : '') },
	server: { port: 5198, strictPort: true, fs: { allow: [site] } },
	build: {
		outDir: resolve(here, 'dist', mode),
		emptyOutDir: true,
		chunkSizeWarningLimit: 8000,
		assetsInlineLimit: 0,
		rollupOptions: { output: { inlineDynamicImports: true } }
	}
}));
