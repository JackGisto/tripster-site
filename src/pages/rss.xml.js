import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { sito } from '../data/sito';

export async function GET(context) {
  const racconti = (await getCollection('racconti', ({ data }) => !data.bozza)).sort(
    (a, b) => b.data.data.getTime() - a.data.data.getTime()
  );

  return rss({
    title: `Racconti di ${sito.nome}`,
    description: sito.descrizione,
    site: context.site ?? sito.url,
    items: racconti.map((racconto) => ({
      title: racconto.data.titolo,
      description: racconto.data.sommario,
      pubDate: racconto.data.data,
      link: `/racconti/${racconto.id}/`,
    })),
    customData: `<language>it-it</language>`,
  });
}
