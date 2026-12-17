// Prepares the Angular build for GitHub Pages.
//
// GitHub Pages has no server-side routing, so a deep link such as /admin/projects/weather
// would otherwise be answered by 404.html with an HTTP 404 status. This script writes a copy
// of index.html into a folder for every known route, so those links return 200 and carry
// their own title, description and Open Graph tags for link previews. The Angular router
// still takes over in the browser as usual.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const SITE_URL = 'https://angjelspasovski.github.io/projects-hub';
const SITE_NAME = 'Projects Hub';
const outputDirectory = join('dist', 'projects-hub', 'browser');

const indexHtml = await readFile(join(outputDirectory, 'index.html'), 'utf8');
const registry = await readFile(join('src', 'app', 'features', 'projects', 'project-registry.ts'), 'utf8');
const english = JSON.parse(await readFile(join('src', 'assets', 'i18n', 'en.json'), 'utf8'));

const translate = (key) => key.split('.').reduce((node, part) => node?.[part], english) ?? key;

const projects = [...registry.matchAll(/id: '([\w-]+)',[\s\S]*?titleKey: '([\w.]+)',\s*summaryKey: '([\w.]+)'/g)].map(
  ([, id, titleKey, summaryKey]) => ({ id, title: translate(titleKey), summary: translate(summaryKey) })
);

if (projects.length === 0) {
  throw new Error('No projects found in project-registry.ts; the route pages would be incomplete.');
}

const defaultDescription = 'Interactive Angular and TypeScript apps in one tested, themeable, bilingual workspace.';

const pages = [
  { path: 'welcome', title: `${SITE_NAME} | Angular portfolio by Angjel Spasovski`, description: defaultDescription },
  { path: 'admin/dashboard', title: `All projects · ${SITE_NAME}`, description: translate('DASHBOARD.SUBTITLE') },
  { path: 'admin/documentation', title: `Documentation · ${SITE_NAME}`, description: 'How Projects Hub is built: architecture, guides for adding a project, and the status of every app.' },
  ...projects.map((project) => ({
    path: `admin/projects/${project.id}`,
    title: `${project.title} · ${SITE_NAME}`,
    description: project.summary
  }))
];

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function renderPage({ path, title, description }) {
  const url = `${SITE_URL}/${path}`;
  const replacements = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`],
    [/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`],
    [/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`],
    [/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`]
  ];

  let html = indexHtml;

  for (const [pattern, replacement] of replacements) {
    if (!pattern.test(html)) {
      throw new Error(`index.html is missing ${pattern}; update scripts/prepare-pages.mjs.`);
    }

    html = html.replace(pattern, replacement);
  }

  return html.replace('</head>', `  <link rel="canonical" href="${url}">\n</head>`);
}

for (const page of pages) {
  const file = join(outputDirectory, page.path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, renderPage(page));
}

// Unknown paths still reach the app through the classic SPA fallback.
await copyFile(join(outputDirectory, 'index.html'), join(outputDirectory, '404.html'));
await writeFile(join(outputDirectory, '.nojekyll'), '');

const today = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((page) => `  <url><loc>${SITE_URL}/${page.path}</loc><lastmod>${today}</lastmod></url>`),
  '</urlset>',
  ''
].join('\n');

await writeFile(join(outputDirectory, 'sitemap.xml'), sitemap);
await writeFile(join(outputDirectory, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`Prepared GitHub Pages: ${pages.length} route pages, 404 fallback, sitemap and robots.txt.`);
