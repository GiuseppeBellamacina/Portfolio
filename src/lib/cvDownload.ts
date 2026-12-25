/**
 * Downloads the CV PDF via blob so no extra browser tab is ever opened.
 * Source is the GitHub raw URL (always up to date) — it sends
 * `Access-Control-Allow-Origin: *`, and the CSP in vercel.json lists it under `connect-src`:
 * without that the fetch fails and the file keeps its own name, cv.pdf.
 */
const CV_URL = 'https://raw.githubusercontent.com/GiuseppeBellamacina/CurriculumVitae/main/cv.pdf';
const CV_FILENAME = 'Giuseppe_Bellamacina_CV.pdf';

export type CvDownloadState = 'idle' | 'loading' | 'done' | 'error';

/** `wait`: ms before the file is handed over, so a button can show its progress */
export async function downloadCV(wait = 0): Promise<boolean> {
	const shown = new Promise((done) => setTimeout(done, wait));
	try {
		const res = await fetch(CV_URL);
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const blob = await res.blob();
		await shown;
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = CV_FILENAME;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		return true;
	} catch {
		await shown;
		// Last resort: plain anchor download (never navigates away or opens a tab).
		const a = document.createElement('a');
		a.href = CV_URL;
		a.download = CV_FILENAME;
		document.body.appendChild(a);
		a.click();
		a.remove();
		return false;
	}
}
