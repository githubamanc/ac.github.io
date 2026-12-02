import { getCollection } from 'astro:content';
import { fmtDate } from '../lib/utils';
export async function GET() {
  const posts = await getCollection('posts', (p) => !p.data.draft);
  const projects = await getCollection('projects');
  const strip = (s = '') => s.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$|[#*_>`\[\]():-]/g, ' ').replace(/\s+/g, ' ').slice(0, 600);
  const items = [
    { title: 'Home', url: '/', kind: 'Page' },
    { title: 'Projects', url: '/projects/', kind: 'Page' },
    { title: 'Writing', url: '/writing/', kind: 'Page' },
    { title: 'CV', url: '/cv/', kind: 'Page' },
    { title: 'About', url: '/about/', kind: 'Page' },
    ...posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()).map((p) => ({
      title: p.data.title, url: `/writing/${p.id}/`, kind: 'Note', sub: fmtDate(p.data.date, 'short'),
      text: `${p.data.description} ${p.data.tags.join(' ')} ${strip(p.body)}`,
    })),
    ...projects.map((p) => ({
      title: p.data.title, url: `/projects/${p.id}/`, kind: 'Project', sub: p.data.year,
      text: `${p.data.summary} ${p.data.stack.join(' ')}`,
    })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
