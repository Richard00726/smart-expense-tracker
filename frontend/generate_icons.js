import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const htmlContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    margin: 0;
    padding: 0;
    background: transparent;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  .icon-canvas {
    width: 512px;
    height: 512px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* OPTION A: Iconic Modern Fintech S + Growth Swoosh */
  #opt-a {
    background: linear-gradient(145deg, #070b12 0%, #0d1527 50%, #05080f 100%);
    border-radius: 115px;
    box-shadow: inset 0 0 0 3px rgba(0, 229, 255, 0.25), 0 20px 50px rgba(0, 0, 0, 0.8);
  }

  /* OPTION B: Smart Expense Signature Swoosh with SE Monogram */
  #opt-b {
    background: radial-gradient(circle at 50% 35%, #132238 0%, #080d16 75%, #04070c 100%);
    border-radius: 115px;
    box-shadow: inset 0 0 0 3px rgba(0, 214, 143, 0.3), 0 20px 50px rgba(0, 0, 0, 0.8);
  }

  /* OPTION C: Minimalist Emerald Growth Arc */
  #opt-c {
    background: linear-gradient(135deg, #09101d 0%, #111e33 60%, #060a12 100%);
    border-radius: 115px;
    box-shadow: inset 0 0 0 3px rgba(56, 189, 248, 0.3), 0 20px 50px rgba(0, 0, 0, 0.8);
  }
</style>
</head>
<body>

  <!-- OPTION A: Iconic S + Swoosh -->
  <div id="opt-a" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 108 108" fill="none">
      <defs>
        <radialGradient id="glowA" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="swooshGradA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="50%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>

      <!-- Ambient Glow -->
      <circle cx="54" cy="54" r="46" fill="url(#glowA)"/>

      <!-- Inner Glass Card -->
      <rect x="18" y="18" width="72" height="72" rx="22" fill="#0f192c" fill-opacity="0.7" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>

      <!-- Bold Geometric S -->
      <path d="M 66 35 L 45 35 C 40 35 37 38 37 42 C 37 46 41 49 46 50 L 61 52 C 67 54 70 57 70 62 C 70 67 67 71 60 71 L 39 71"
            stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Inner S Highlight -->
      <path d="M 64 35 L 45 35 C 40 35 37 38 37 42 C 37 46 41 49 46 50 L 61 52 C 67 54 70 57 70 62 C 70 67 67 71 60 71 L 41 71"
            stroke="url(#swooshGradA)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.4"/>

      <!-- Signature Upward Growth Swoosh -->
      <path d="M 24 68 C 42 76, 68 66, 82 43"
            stroke="url(#swooshGradA)" stroke-width="5" stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="83" cy="41" r="5" fill="#00e5ff"/>
      <circle cx="83" cy="41" r="2.5" fill="#ffffff"/>
    </svg>
  </div>

  <!-- OPTION B: SE Monogram + Inner Brand Signature -->
  <div id="opt-b" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 108 108" fill="none">
      <defs>
        <radialGradient id="glowB" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00d084" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#00d084" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="emeraldGradB" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00b894"/>
          <stop offset="100%" stop-color="#00d084"/>
        </linearGradient>
      </defs>

      <!-- Center Glow -->
      <circle cx="54" cy="54" r="48" fill="url(#glowB)"/>

      <!-- Clean SE Typography Mark -->
      <text x="25" y="58" font-size="34" font-weight="900" fill="#ffffff" letter-spacing="-1">S</text>
      <text x="50" y="58" font-size="34" font-weight="900" fill="#38bdf8" letter-spacing="-1">E</text>

      <!-- Signature Brand Swoosh -->
      <path d="M 20 68 C 42 82, 70 82, 86 64"
            stroke="url(#emeraldGradB)" stroke-width="5" stroke-linecap="round"/>

      <!-- Terminal Dot -->
      <circle cx="88.5" cy="62" r="5" fill="#00d084"/>
      <circle cx="88.5" cy="62" r="2" fill="#ffffff"/>

      <!-- Subtle TRACKER Subtitle -->
      <text x="32" y="88" font-size="7.5" font-weight="700" fill="#94a3b8" letter-spacing="3.5">TRACKER</text>
    </svg>
  </div>

  <!-- OPTION C: Minimalist Growth Arc + Smart Currency Symbol -->
  <div id="opt-c" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 108 108" fill="none">
      <defs>
        <linearGradient id="neonGradC" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#00d084"/>
        </linearGradient>
      </defs>

      <!-- Geometric Shield / Wallet Shape -->
      <path d="M 54 18 L 84 28 C 84 56 68 78 54 86 C 40 78 24 56 24 28 Z"
            fill="#0f192c" stroke="rgba(56, 189, 248, 0.3)" stroke-width="2"/>

      <!-- Rupee Currency Symbol Intertwined -->
      <path d="M 42 36 L 66 36 M 42 43 L 64 43 M 42 36 L 42 56 C 48 56 56 55 58 48 C 60 41 50 36 42 36 Z M 48 54 L 66 72"
            stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Signature Ascending Swoosh -->
      <path d="M 28 66 C 45 74, 68 66, 80 44"
            stroke="url(#neonGradC)" stroke-width="4.5" stroke-linecap="round"/>

      <circle cx="81.5" cy="42" r="4.5" fill="#00e5ff"/>
      <circle cx="81.5" cy="42" r="2" fill="#ffffff"/>
    </svg>
  </div>

</body>
</html>
`;

async function main() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 1800 } });
  await page.setContent(htmlContent);

  const targets = [
    { id: '#opt-a', file: 'app_icon_option_a.png' },
    { id: '#opt-b', file: 'app_icon_option_b.png' },
    { id: '#opt-c', file: 'app_icon_option_c.png' }
  ];

  for (const t of targets) {
    const el = await page.$(t.id);
    const dest = path.join(outDir, t.file);
    await el.screenshot({ path: dest, omitBackground: true });
    console.log(`Saved ${dest}`);
  }

  await browser.close();
}

main().catch(console.error);
