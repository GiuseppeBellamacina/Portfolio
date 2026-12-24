import { mount, type Component } from 'svelte';
import '../src/app.css';
import '../static/fa-subset.css';
import './shared/base.css';

declare const __MOCK__: string;

const pick = __MOCK__ || new URLSearchParams(location.search).get('m') || 'a';
const apps: Record<string, () => Promise<{ default: Component }>> = {
	...(!__MOCK__ || __MOCK__ === 'a' ? { a: () => import('./a/App.svelte') } : {}),
	...(!__MOCK__ || __MOCK__ === 'b' ? { b: () => import('./b/App.svelte') } : {}),
	...(!__MOCK__ || __MOCK__ === 'c' ? { c: () => import('./c/App.svelte') } : {})
};

document.documentElement.dataset.mock = pick;
// After the first paint: until then a phone reports the width of a desktop page
const painted = new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
void Promise.all([(apps[pick] ?? apps.a)!(), painted]).then(([m]) =>
	mount(m.default, { target: document.getElementById('app')! })
);
