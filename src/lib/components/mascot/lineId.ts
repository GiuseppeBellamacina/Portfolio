import * as data from './mascotData';

// Dev only: "group#index" of a line, e.g. "sectionLines.it.about#2", to study what Turi says
const ids = new Map<string, string>();

function walk(value: unknown, path: string, index?: number) {
	if (typeof value === 'string') ids.set(value, index === undefined ? path : `${path}#${index}`);
	else if (Array.isArray(value)) value.forEach((v, i) => walk(v, path, i));
	else if (value && typeof value === 'object') {
		if ('text' in value) walk(value.text, path, index);
		else
			for (const [k, v] of Object.entries(value))
				walk(v, index === undefined ? `${path}.${k}` : `${path}#${index}.${k}`);
	}
}

export function lineId(raw: string): string {
	if (!ids.size) for (const [name, value] of Object.entries(data)) walk(value, name);
	return ids.get(raw) ?? '?';
}
