import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { MUSOCI_CLIENT_CONFIG } from '../site/client-config.js';
import {
  MUSOCI_SHOWCASE_ITEMS,
  MUSOCI_MEMBERSHIP_TIERS,
  renderMusociHomeHTML
} from '../site/home-template.js';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

test('MuSoci client-config stays in clean-slate handoff state with zero secrets', () => {
  assert.equal(MUSOCI_CLIENT_CONFIG.isInstalled, false);
  assert.equal(MUSOCI_CLIENT_CONFIG.identity.legalName, 'MuSoci LLC');
  assert.equal(MUSOCI_CLIENT_CONFIG.features.shop, true);
  assert.equal(MUSOCI_CLIENT_CONFIG.features.videoPortal, true);
  assert.equal(MUSOCI_CLIENT_CONFIG.features.liveStreaming, true);

  const rawConfig = fs.readFileSync(path.join(ROOT, 'site', 'client-config.js'), 'utf8');
  assert.doesNotMatch(rawConfig, /sk_live_|sk_test_|PRIVATE KEY|AIza[0-9A-Za-z-_]{30}/);
});

test('MuSoci home template renders all 9 lazy showcase videos and 7 membership catalog items', () => {
  assert.equal(MUSOCI_SHOWCASE_ITEMS.length, 9);
  assert.equal(MUSOCI_MEMBERSHIP_TIERS.length, 7);

  const html = renderMusociHomeHTML();
  assert.ok(html.includes('Where Creators and Audiences Connect'));
  assert.ok(html.includes('data-video-src="./assets/videos/hero-vid.mp4"'));
  // Ensure no eager autoplay attributes sneak back onto showcase videos
  assert.doesNotMatch(html, /<video[^>]*\bautoplay\b/i);
  assert.ok(html.includes('preload="none"'));
});

test('Every asset referenced by site/ exists on disk and stays well under Cloudflare 25MB limit', () => {
  const MAX_CF_BYTES = 25 * 1024 * 1024;
  const assetsRoot = path.join(ROOT, 'assets');
  assert.ok(fs.existsSync(assetsRoot), 'assets/ directory must exist');

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        const size = fs.statSync(full).size;
        assert.ok(size < MAX_CF_BYTES, `Asset exceeds 25MB Cloudflare limit: ${full}`);
      }
    }
  };
  walk(assetsRoot);

  const siteFiles = [
    path.join(ROOT, 'site', 'client-config.js'),
    path.join(ROOT, 'site', 'preload.js'),
    path.join(ROOT, 'site', 'home-template.js'),
    path.join(ROOT, 'site', 'theme.css'),
    path.join(ROOT, 'build.mjs')
  ];
  const refRegex = /(?:\.\.|\.)\/assets\/[A-Za-z0-9._\/-]+/g;
  for (const file of siteFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(refRegex) || [];
    for (const ref of matches) {
      const cleanRel = ref.replace(/^\.\.\//, '').replace(/^\.\//, '');
      const resolved = path.join(ROOT, cleanRel);
      assert.ok(fs.existsSync(resolved), `Missing referenced asset ${ref} in ${path.basename(file)}`);
    }
  }
});

test('wrangler.json obeys Foundation Zero-Secret Rule (no vars block)', () => {
  const wrangler = JSON.parse(fs.readFileSync(path.join(ROOT, 'wrangler.json'), 'utf8'));
  assert.equal(wrangler.name, 'musoci');
  assert.equal(wrangler.pages_build_output_dir, './dist');
  assert.equal('vars' in wrangler, false, 'wrangler.json must never declare a vars block');
});
