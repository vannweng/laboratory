// Regenerate the static header on every public page, or check it with --check.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const projects = ['home-buying', 'investment', 'english', 'reading', 'fire', 'rebalance', 'inspiration', 'fertility'];
const pages = [
  { path: 'index.html', home: true },
  { path: 'english/listening/roots.html', notes: 'english/notes.html' },
  { path: 'english/listening/video.html', notes: 'english/notes.html' },
  ...projects.flatMap((project) => [
    { path: project === 'english' ? 'english/listening/index.html' : `${project}/index.html`, notes: `${project}/notes.html` },
    { path: `${project}/notes.html` },
  ]),
];

function header({ path, home, notes }) {
  const site = relative(dirname(path), '.');
  const homeUrl = site ? site + '/' : './';
  const sprite = homeUrl + 'assets/iconoven.svg';
  const icon = (name) => `<svg aria-hidden="true" focusable="false"><use href="${sprite}#${name}"></use></svg>`;
  const secondary = home ? '' : `
  <nav class="lab-header__project" aria-label="作品導覽">
    <a href="${homeUrl}#works"><span aria-hidden="true">←</span> 回所有作品</a>${notes ? `
    <a href="${relative(dirname(path), notes)}">專案筆記</a>` : ''}
  </nav>`;

  return `<!-- site-header:start -->
<header class="lab-header">
  <div class="lab-header__top">
    <a class="lab-header__brand" href="${homeUrl}" aria-label="生活實驗室首頁">
      ${icon('leaf')}<span>生活實驗室</span>
    </a>
    <${home ? 'nav class="lab-header__nav" aria-label="網站導覽"' : 'div class="lab-header__nav"'}>${home ? `
      <a href="#works">作品</a>` : ''}
      <button type="button" class="lab-header__theme" data-theme-toggle aria-label="切換至暗色模式" aria-pressed="false">
        <span class="lab-header__light">${icon('sun')}</span>
        <span class="lab-header__dark">${icon('moon')}</span>
      </button>
    </${home ? 'nav' : 'div'}>
  </div>${secondary}
</header>
<!-- site-header:end -->`;
}

const check = process.argv.includes('--check');
for (const page of pages) {
  const file = new URL(page.path, root);
  const html = readFileSync(file, 'utf8');
  const block = /<!-- site-header:start -->[\s\S]*?<!-- site-header:end -->/;
  if (!block.test(html)) throw new Error(`Missing header markers: ${fileURLToPath(file)}`);
  const updated = html.replace(block, () => header(page));
  if (updated === html) continue;

  if (check) {
    console.error(`Header needs regeneration: ${page.path}`);
    process.exitCode = 1;
  } else {
    writeFileSync(file, updated);
  }
}
