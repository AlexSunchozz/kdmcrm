import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const OUTPUT_DIR = path.resolve('gh-pages');
const PAGES_DIR = path.join(DIST_DIR, 'pages');
const REPO_NAME = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'kdmcrm';
const BASE_PATH = `/${REPO_NAME}`;

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  throw new Error('Файл dist/index.html не найден. Сначала выполни npm run build.');
}

// dist/pages/catalog/item.html → gh-pages/catalog/item/index.html.
const pages = [
  ['index.html', ''],
  ...(fs.existsSync(PAGES_DIR)
    ? fs
        .readdirSync(PAGES_DIR, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
        .map((entry) => path.relative(PAGES_DIR, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
        .filter((file) => file !== '404.html')
        .sort()
        .map((file) => [`pages/${file}`, file.replace(/\.html$/, '')])
    : []),
];

function rewriteUrl(value, sourceFile) {
  if (
    !value ||
    value.startsWith('#') ||
    value.startsWith('//') ||
    /^(https?:|mailto:|tel:|data:|javascript:)/i.test(value)
  ) {
    return value;
  }

  const match = value.match(/^([^?#]*)([?#].*)?$/);
  if (!match) return value;

  const [, urlPath, suffix = ''] = match;

  // Абсолютная ссылка на страницу получает завершающий слэш, как в Apollo.
  if (urlPath.startsWith('/')) {
    return `${BASE_PATH}${urlPath.replace(/\/+$/, '')}/${suffix}`;
  }

  // Пути из @@root вычислены относительно исходного HTML в dist.
  if (urlPath.startsWith('./') || urlPath.startsWith('../')) {
    const resourcePath = path.posix.join(path.posix.dirname(sourceFile), urlPath);
    return `${BASE_PATH}/${resourcePath.replace(/^\/+/, '')}${suffix}`;
  }

  return value;
}

function rewriteHtml(html, sourceFile) {
  return html.replace(
    /\b(href|src|poster|srcset|data-gallery-thumb)\s*=\s*(["'])(.*?)\2/gi,
    (_attribute, name, quote, value) => {
      const rewritten =
        name.toLowerCase() === 'srcset'
          ? value
              .split(',')
              .map((item) => {
                const parts = item.trim().split(/\s+/);
                parts[0] = rewriteUrl(parts[0], sourceFile);
                return parts.join(' ');
              })
              .join(', ')
          : rewriteUrl(value, sourceFile);

      return `${name}=${quote}${rewritten}${quote}`;
    },
  );
}

function writePage(sourceFile, outputFile) {
  const outputPath = path.join(OUTPUT_DIR, outputFile);
  const html = fs.readFileSync(path.join(DIST_DIR, sourceFile), 'utf8');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, rewriteHtml(html, sourceFile));
  console.log(`✓ ${sourceFile} → ${outputFile}`);
}

fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

for (const directory of ['css', 'js', 'img', 'fonts']) {
  const source = path.join(DIST_DIR, directory);
  if (fs.existsSync(source)) {
    fs.cpSync(source, path.join(OUTPUT_DIR, directory), { recursive: true });
  }
}

for (const file of ['favicon.ico', 'site.webmanifest']) {
  const source = path.join(DIST_DIR, file);
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, path.join(OUTPUT_DIR, file));
  }
}

for (const [sourceFile, route] of pages) {
  writePage(sourceFile, path.posix.join(route, 'index.html'));
}

if (fs.existsSync(path.join(PAGES_DIR, '404.html'))) {
  writePage('pages/404.html', '404.html');
}

console.log('\nGitHub Pages подготовлен: gh-pages/');
