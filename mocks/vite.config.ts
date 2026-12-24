// Design mockups, outside the site's build. Run:  bunx vite mocks   then open /?m=a, /?m=b or /?m=c
// `bunx vite build mocks --mode a` writes a self-contained page to mocks/dist/a
import { svelte } from '@sveltejs/vite-plugin-svelte';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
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

export default defineConfig(({ mode, command }) => ({
	root: here,
	base: './',
	publicDir: command === 'serve' ? resolve(site, 'static') : false,
	plugins: [realComponents(), inlineImages(), svelte(), wgslVitePlugin({ minify: true })],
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
