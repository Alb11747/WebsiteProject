import type { PageServerLoad } from './$types';

interface FeaturedItem {
	name: string;
	rarity: number;
}

interface WishBanner {
	name: string;
	featured: FeaturedItem[];
	duration: string;
	image?: string;
}

export interface VersionGroup {
	version: string;
	banners: WishBanner[];
}

const API_URL =
	'https://genshin-impact.fandom.com/api.php?action=parse&page=Wish/History&prop=text&format=json';

function decodeHtmlEntities(text: string): string {
	return text
		.replace(/&#173;/g, '')
		.replace(/\xad/g, '')
		.replace(/&#39;/g, "'")
		.replace(/&#34;/g, '"')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#8212;/g, '\u2014')
		.replace(/&nbsp;/g, ' ');
}

function stripHtml(html: string): string {
	return html.replace(/<[^>]+>/g, '').trim();
}

function parseWishHistory(html: string): VersionGroup[] {
	const versions: VersionGroup[] = [];

	// Split by h3 headings (each version is an h3)
	const sections = html.split('<h3>');

	for (const section of sections.slice(1)) {
		// Extract version name
		const versionMatch = section.match(
			/<span class="mw-headline"[^>]*>([^<]+)<\/span>/
		);
		if (!versionMatch) continue;
		const version = versionMatch[1];

		// Find the sortable table in this section
		const tableMatch = section.match(
			/<table class="article-table alternating-colors-table sortable">(.*?)<\/table>/s
		);
		if (!tableMatch) continue;

		const banners: WishBanner[] = [];
		const rows = tableMatch[1].split('<tr>');

		for (const row of rows.slice(2)) {
			// skip empty + header
			const cells = [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => m[1]);
			if (cells.length < 3) continue;

			// Banner name
			const nameLinks = [...cells[0].matchAll(/title="([^"]+)"/g)].map((m) => m[1]);
			let bannerName = nameLinks.length > 0 ? nameLinks[nameLinks.length - 1] : stripHtml(cells[0]);
			bannerName = decodeHtmlEntities(bannerName);
			// Remove date suffix from banner names like "Ballad in Goblets/2020-09-28"
			bannerName = bannerName.replace(/\/\d{4}-\d{2}-\d{2}$/, '');

			// Banner image
			const imgMatch = cells[0].match(/src="([^"]+)"/);
			const image = imgMatch ? imgMatch[1] : undefined;

			// Featured items with rarity
			const cardMatches = [
				...cells[1].matchAll(/card-quality-(\d).*?title="([^"]+)"/gs)
			];
			const featured: FeaturedItem[] = [];
			const seen = new Set<string>();
			for (const [, rarity, name] of cardMatches) {
				if (name.includes('Element ') || name.includes(' Icon')) continue;
				const decodedName = decodeHtmlEntities(name);
				if (seen.has(decodedName)) continue;
				seen.add(decodedName);
				featured.push({ name: decodedName, rarity: parseInt(rarity) });
			}

			// Duration
			let duration = stripHtml(cells[2]);
			duration = decodeHtmlEntities(duration);
			duration = duration.replace(/\s+/g, ' ').trim();

			banners.push({ name: bannerName, featured, duration, image });
		}

		if (banners.length > 0) {
			versions.push({ version, banners });
		}
	}

	return versions;
}

export const load: PageServerLoad = async ({ fetch }) => {
	const response = await fetch(API_URL);
	if (!response.ok) {
		return { versions: [], error: 'Failed to fetch wish history data' };
	}

	const data = await response.json();
	const html: string = data?.parse?.text?.['*'] ?? '';
	if (!html) {
		return { versions: [], error: 'No data found' };
	}

	const versions = parseWishHistory(html);

	return { versions, error: null };
};
