import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const before = process.env.GITHUB_EVENT_BEFORE || '';
const head = process.env.GITHUB_SHA || 'HEAD';
const host = 'dominion-fortress.com';
const key = fs.readFileSync('78821ddcb47948e1beaeef9af7e12d5d.txt', 'utf8').trim();

if (!/^[a-f0-9]{32}$/.test(key) || key !== '78821ddcb47948e1beaeef9af7e12d5d') {
  throw new Error('The public IndexNow key file is missing or does not match its filename.');
}

const git = args => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const parseSitemap = xml => new Map(
  [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)]
    .map(match => [match[1], match[2] || ''])
);
const current = parseSitemap(fs.readFileSync('sitemap.xml', 'utf8'));
const changedUrls = new Set();
const isFirstPush = !before || /^0+$/.test(before);
let previous = new Map();

if (!isFirstPush) {
  try {
    previous = parseSitemap(git(['show', before + ':sitemap.xml']));
  } catch {
    previous = new Map();
  }

  const nameStatus = git(['diff', '--name-status', before, head]);
  for (const row of nameStatus.split('\n').filter(Boolean)) {
    const columns = row.split('\t');
    const status = columns[0];
    const paths = status.startsWith('R') ? columns.slice(1) : [columns[1]];
    for (const file of paths) {
      if (!file || !file.endsWith('.html') || file === '404.html' || /^google[0-9a-f]+\.html$/i.test(file)) continue;
      const route = file === 'index.html'
        ? '/'
        : file.endsWith('/index.html')
          ? '/' + file.slice(0, -'index.html'.length)
          : null;
      if (!route) continue;
      const url = 'https://' + host + route;
      if (current.has(url) || previous.has(url)) changedUrls.add(url);
    }
  }

  for (const [url, lastmod] of current) {
    if (!previous.has(url) || previous.get(url) !== lastmod) changedUrls.add(url);
  }
  for (const url of previous.keys()) {
    if (!current.has(url)) changedUrls.add(url);
  }
} else {
  for (const url of current.keys()) changedUrls.add(url);
}

const urls = [...changedUrls].sort();
if (!urls.length) {
  process.stdout.write('No changed canonical sitemap URLs to submit.\n');
  process.exit(0);
}
if (urls.length > 10000) throw new Error('IndexNow batch exceeds the 10,000 URL limit.');

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key,
    keyLocation: 'https://' + host + '/' + key + '.txt',
    urlList: urls
  })
});

if (!response.ok) {
  const detail = await response.text();
  throw new Error('IndexNow submission failed (' + response.status + '): ' + detail);
}
process.stdout.write('IndexNow accepted ' + urls.length + ' changed canonical URLs for ' + host + '.\n');
