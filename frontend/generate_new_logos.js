import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const iconsHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    margin: 0;
    padding: 0;
    background: transparent;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }
  .icon-canvas {
    width: 512px;
    height: 512px;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 115px;
    box-sizing: border-box;
  }

  /* LOGO 1: EXACT INNER LOGO (Faithful Splash/Header translation) */
  #logo-inner-brand {
    background: radial-gradient(circle at 50% 40%, #152238 0%, #090e17 70%, #04070c 100%);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  }

  /* LOGO 2: SNAPCHAT / WHATSAPP STYLE (Vibrant Full-Color Emerald Tile) */
  #logo-vibrant-snap {
    background: linear-gradient(135deg, #00e676 0%, #00b0ff 100%);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.25);
  }

  /* LOGO 3: GPAY / GROWW OFFICIAL PLAY STORE STYLE (Clean Pure White Base) */
  #logo-clean-white {
    background: #ffffff;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.06);
  }

  /* LOGO 4: 3D LUXURY FINTECH COIN & RUPEE */
  #logo-3d-rupee {
    background: radial-gradient(circle at 50% 30%, #1a2740 0%, #080d16 80%, #030508 100%);
    box-shadow: inset 0 0 0 2px rgba(0, 229, 255, 0.25);
  }
</style>
</head>
<body>

  <!-- LOGO 1: EXACT INNER BRAND TRANSLATION -->
  <div id="logo-inner-brand" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
        <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Glass Badge Frame -->
      <rect x="18" y="18" width="104" height="104" rx="28" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/>

      <!-- Monogram 'SE' -->
      <text x="70" y="68" text-anchor="middle" font-size="44" font-weight="900" fill="#ffffff" letter-spacing="-1.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">SE</text>

      <!-- Signature Curved Swoosh (Exact from App) -->
      <path d="M 28 84 C 54 94, 88 94, 110 76" stroke="url(#swooshGrad1)" stroke-width="5.5" stroke-linecap="round"/>

      <!-- Signature Glowing Terminal Dot -->
      <circle cx="112" cy="74" r="5" fill="#00e5ff" filter="url(#dotGlow)"/>
      <circle cx="112" cy="74" r="2.5" fill="#ffffff"/>

      <!-- Micro Subtitle: TRACKER -->
      <text x="70" y="106" text-anchor="middle" font-size="10" font-weight="800" fill="#94a3b8" letter-spacing="4.5">TRACKER</text>
    </svg>
  </div>

  <!-- LOGO 2: SNAPCHAT / WHATSAPP STYLE (Solid Vibrant Tile with Pure White Silhouette) -->
  <div id="logo-vibrant-snap" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <filter id="dropWhite" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="rgba(0,0,0,0.25)"/>
        </filter>
      </defs>

      <g filter="url(#dropWhite)">
        <!-- Modern Smart Wallet Silhouette -->
        <rect x="26" y="34" width="68" height="52" rx="14" fill="#ffffff"/>
        
        <!-- Wallet Card Flap Cutout -->
        <path d="M 64 48 L 88 48 C 91.3 48, 94 50.7, 94 54 L 94 66 C 94 69.3, 91.3 72, 88 72 L 64 72 C 60.7 72, 58 69.3, 58 66 L 58 54 C 58 50.7, 60.7 48, 64 48 Z" fill="#00c853"/>
        
        <!-- Center Metallic Clasp / Coin -->
        <circle cx="76" cy="60" r="4.5" fill="#ffffff"/>

        <!-- Upward Ascending Growth Arrow out of Wallet -->
        <path d="M 40 46 L 52 24 L 64 46" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 52 24 L 52 46" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      </g>
    </svg>
  </div>

  <!-- LOGO 3: GPAY & GROWW OFFICIAL PLAY STORE STYLE (Clean Pure White Background) -->
  <div id="logo-clean-white" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="gwEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00E676"/>
          <stop offset="100%" stop-color="#00C853"/>
        </linearGradient>
        <linearGradient id="gwCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00E5FF"/>
          <stop offset="100%" stop-color="#0091EA"/>
        </linearGradient>
        <filter id="floatShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="rgba(0, 145, 234, 0.22)"/>
        </filter>
      </defs>

      <!-- Floating 3D Geometric Growth Wings -->
      <g filter="url(#floatShadow)">
        <!-- Left Wing (Cash / Emerald) -->
        <path d="M 32 78 C 32 54, 48 38, 60 52 C 60 68, 48 88, 32 78 Z" fill="url(#gwEmerald)"/>

        <!-- Right Wing (UPI / Cyan) -->
        <path d="M 88 42 C 88 66, 72 82, 60 68 C 60 52, 72 32, 88 42 Z" fill="url(#gwCyan)"/>

        <!-- Central Ascending Surge Path -->
        <path d="M 38 72 C 54 80, 66 66, 82 38" stroke="#0091EA" stroke-width="8" stroke-linecap="round"/>

        <!-- Glowing Apex Growth Bead -->
        <circle cx="82" cy="38" r="9" fill="#00E5FF"/>
        <circle cx="82" cy="38" r="4.5" fill="#ffffff"/>
      </g>
    </svg>
  </div>

  <!-- LOGO 4: 3D LUXURY FINTECH COIN WITH RUPEE & GROWTH VECTOR -->
  <div id="logo-3d-rupee" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="coinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="50%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
        <linearGradient id="goldGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#00d084"/>
        </linearGradient>
        <filter id="rupeeGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Outer 3D Coin Rim -->
      <circle cx="60" cy="60" r="46" fill="url(#coinGrad)" stroke="rgba(255,255,255,0.12)" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="40" fill="none" stroke="url(#goldGlow)" stroke-width="2" stroke-dasharray="4 2"/>

      <!-- Bold Rupee Symbol (₹) -->
      <g filter="url(#rupeeGlow)">
        <!-- Top bar 1 -->
        <line x1="44" y1="40" x2="72" y2="40" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Top bar 2 -->
        <line x1="44" y1="48" x2="68" y2="48" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Rupee Arc & Stem -->
        <path d="M 52 40 L 52 62 C 64 62, 70 56, 70 48 C 70 42, 64 40, 56 40" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Diagonal Leg -->
        <line x1="53" y1="62" x2="72" y2="82" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
      </g>

      <!-- Upward Soaring Neon Arrow Arc -->
      <path d="M 28 82 C 44 88, 76 86, 92 48" stroke="url(#goldGlow)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="92" cy="48" r="6" fill="#00e5ff"/>
      <circle cx="92" cy="48" r="2.5" fill="#ffffff"/>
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

  const page = await browser.newPage({ viewport: { width: 1400, height: 1800 } });
  await page.setContent(iconsHtml);

  const targets = [
    { id: '#logo-inner-brand', file: 'new_logo_1_inner_brand.png' },
    { id: '#logo-vibrant-snap', file: 'new_logo_2_vibrant_snapchat.png' },
    { id: '#logo-clean-white', file: 'new_logo_3_clean_white_playstore.png' },
    { id: '#logo-3d-rupee', file: 'new_logo_4_3d_rupee_coin.png' }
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
