#!/usr/bin/env node
/**
 * build.mjs — MuSoci Thin Overlay Builder (Foundation Option B)
 *
 * Pulls Foundation Core (`earlalex/foundation` in CI/Cloudflare Pages, or local sibling
 * `../foundation-main` / `FOUNDATION_LOCAL_PATH` in dev) and overlays MuSoci's `site/`,
 * `assets/`, `wrangler.json`, `_headers`, and `_redirects` into `./dist` (plus gitignored
 * root `functions/`, `utils/`, and `shared/` for Cloudflare Pages Functions).
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const SITE_ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const FOUNDATION_REPO = process.env.FOUNDATION_REPO || 'https://github.com/earlalex/foundation.git';
const FOUNDATION_REF = process.env.FOUNDATION_REF || 'main';
const IS_CI = Boolean(process.env.CI || process.env.CF_PAGES);

const localCore = process.env.FOUNDATION_LOCAL_PATH || path.resolve(SITE_ROOT, '..', 'foundation-main');
let corePath = '';
let tempDir = '';

if (fs.existsSync(path.join(localCore, 'scripts', 'assemble-site.mjs')) && (!IS_CI || Boolean(process.env.FOUNDATION_LOCAL_PATH))) {
  corePath = localCore;
} else {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-bootstrap-'));
  const token = (process.env.FOUNDATION_GITHUB_TOKEN || process.env.GITHUB_TOKEN || '').trim();
  const cloneArgs = [];
  if (token && FOUNDATION_REPO.startsWith('https://github.com/')) {
    const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
    cloneArgs.push('-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${basic}`);
  }
  cloneArgs.push('clone', '--depth', '1', '--branch', FOUNDATION_REF, FOUNDATION_REPO, tempDir);
  try {
    execFileSync('git', cloneArgs, { stdio: 'inherit' });
  } catch {
    console.error(
      '[Foundation Build]: Failed to clone Foundation core. Because earlalex/foundation is private, add FOUNDATION_GITHUB_TOKEN (fine-grained read-only Contents PAT for earlalex/foundation) as a Cloudflare Pages Encrypted Secret.'
    );
    process.exit(1);
  }
  corePath = tempDir;
}

const HEAD_INJECT_HTML = `
  <meta name="description" content="MuSoci — Fan-powered streaming and creator-fueled culture across music, films, podcasts, audiobooks, and live experiences." />
  <meta name="theme-color" content="#000000" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="MuSoci" />
  <meta property="og:title" content="MuSoci — Where Creators and Audiences Connect" />
  <meta property="og:description" content="Discover, vote, stream, and support independent creators across music, movies, podcasts, audiobooks, and live broadcasts." />
  <meta property="og:image" content="./assets/posters/hero-vid.webp" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preload" as="image" href="./assets/images/logos/musoci-logo.png" fetchpriority="high" />
  <link rel="preload" as="image" href="./assets/posters/hero-vid.webp" fetchpriority="high" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700&family=Poppins:wght@600;700&family=Open+Sans:wght@400;600&display=swap" rel="stylesheet" />
`;

try {
  const { assembleSite } = await import(pathToFileURL(path.join(corePath, 'scripts', 'assemble-site.mjs')).href);
  assembleSite({
    siteRoot: SITE_ROOT,
    outDir: path.join(SITE_ROOT, 'dist'),
    foundationRepo: FOUNDATION_REPO,
    foundationRef: FOUNDATION_REF,
    localFoundationPath: corePath,
    siteName: 'musoci',
    htmlTitle: 'MuSoci — Where Creators and Audiences Connect',
    headInjectHtml: HEAD_INJECT_HTML
  });
} finally {
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
}
