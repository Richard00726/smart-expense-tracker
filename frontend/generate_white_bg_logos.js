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
    background: #ffffff; /* PURE WHITE BACKGROUND FOR THE LOGO */
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.06);
  }

  /* Subtly elevated white card with subtle rim */
  #logo-w1 {
    background: #ffffff;
  }
  #logo-w2 {
    background: #ffffff;
  }
  #logo-w3 {
    background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  }
  #logo-w4 {
    background: #ffffff;
  }
</style>
</head>
<body>

  <!-- W1: OPTION C DIRECTLY ON PURE WHITE (No dark box) -->
  <div id="logo-w1" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGradW1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00c853"/>
          <stop offset="100%" stop-color="#0091ea"/>
        </linearGradient>
        <filter id="shadowW1" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="rgba(0, 145, 234, 0.25)"/>
        </filter>
        <filter id="dotGlowW1" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- 'Smart' in bold deep obsidian/navy -->
      <text x="70" y="52" text-anchor="middle" font-size="20" font-weight="900" fill="#0f172a" letter-spacing="-0.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

      <!-- 'EXPENSE' in clean modern slate -->
      <text x="70" y="70" text-anchor="middle" font-size="14.5" font-weight="800" fill="#475569" letter-spacing="2">EXPENSE</text>

      <!-- Signature Curved Swoosh in Vibrant Emerald-to-Cyan -->
      <path d="M 24 85 C 52 98, 92 98, 116 76" stroke="url(#swooshGradW1)" stroke-width="6" stroke-linecap="round" filter="url(#shadowW1)"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="118" cy="74" r="6" fill="#0091ea" filter="url(#dotGlowW1)"/>
      <circle cx="118" cy="74" r="3" fill="#ffffff"/>

      <!-- TRACKER in vibrant mint green -->
      <text x="70" y="112" text-anchor="middle" font-size="12" font-weight="800" fill="#00b894" letter-spacing="5">TRACKER</text>
    </svg>
  </div>

  <!-- W2: PURE WHITE WITH SUBTLE FRAME BORDER (Framed Option C) -->
  <div id="logo-w2" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGradW2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>
        <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 208, 132, 0.4)"/>
          <stop offset="100%" stop-color="rgba(0, 180, 216, 0.4)"/>
        </linearGradient>
      </defs>

      <!-- Light Elegant Squircle Border -->
      <rect x="14" y="14" width="112" height="112" rx="30" fill="#ffffff" stroke="url(#borderGrad)" stroke-width="2"/>

      <!-- 'Smart' Typography -->
      <text x="70" y="52" text-anchor="middle" font-size="20" font-weight="900" fill="#090e17" letter-spacing="-0.3">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="70" y="70" text-anchor="middle" font-size="14.5" font-weight="800" fill="#334155" letter-spacing="2">EXPENSE</text>

      <!-- Curved Swoosh -->
      <path d="M 25 84 C 52 97, 90 97, 114 76" stroke="url(#swooshGradW2)" stroke-width="6" stroke-linecap="round"/>

      <!-- Terminal Dot -->
      <circle cx="116" cy="74" r="6" fill="#00b4d8"/>
      <circle cx="116" cy="74" r="3" fill="#ffffff"/>

      <!-- TRACKER -->
      <text x="70" y="112" text-anchor="middle" font-size="11.5" font-weight="800" fill="#00d084" letter-spacing="4.5">TRACKER</text>
    </svg>
  </div>

  <!-- W3: CLEAN "Smart" FOCUS ON PURE WHITE (Single Title Focus) -->
  <div id="logo-w3" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGradW3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00c853"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
      </defs>

      <!-- 'Smart' Prominent -->
      <text x="70" y="62" text-anchor="middle" font-size="28" font-weight="900" fill="#0b111e" letter-spacing="-0.5">Smart</text>

      <!-- Curved Swoosh directly under Smart -->
      <path d="M 28 80 C 52 93, 88 93, 112 72" stroke="url(#swooshGradW3)" stroke-width="6.5" stroke-linecap="round"/>

      <!-- Glowing Beacon Dot -->
      <circle cx="114" cy="70" r="6.5" fill="#00e5ff"/>
      <circle cx="114" cy="70" r="3" fill="#00c853"/>

      <!-- Subtitle: EXPENSE TRACKER -->
      <text x="70" y="108" text-anchor="middle" font-size="10" font-weight="800" fill="#64748b" letter-spacing="3.5">EXPENSE TRACKER</text>
    </svg>
  </div>

  <!-- W4: GROWW / GPAY STYLE DUAL-TONE FLUID BADGE ON PURE WHITE -->
  <div id="logo-w4" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="gwEmeraldW4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00e676"/>
          <stop offset="100%" stop-color="#00c853"/>
        </linearGradient>
        <linearGradient id="gwCyanW4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#0091ea"/>
        </linearGradient>
        <filter id="shadowW4" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="rgba(0, 145, 234, 0.22)"/>
        </filter>
      </defs>

      <g filter="url(#shadowW4)">
        <!-- Top 'Smart' -->
        <text x="70" y="38" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a" letter-spacing="0.5">Smart</text>

        <!-- Interlocking Cash & UPI Dual Arcs -->
        <!-- Cash Arc (Emerald) -->
        <path d="M 38 78 C 38 58, 54 48, 70 58 C 86 68, 98 56, 102 46 C 102 68, 82 92, 58 92 C 44 92, 38 86, 38 78 Z" fill="url(#gwEmeraldW4)"/>
        <!-- UPI Arc (Cyan) -->
        <path d="M 102 56 C 102 76, 86 86, 70 76 C 54 66, 42 78, 38 88 C 38 66, 58 42, 82 42 C 96 42, 102 48, 102 56 Z" fill="url(#gwCyanW4)" opacity="0.9"/>

        <!-- Apex Dot -->
        <circle cx="94" cy="46" r="6" fill="#00e5ff"/>
        <circle cx="94" cy="46" r="2.8" fill="#ffffff"/>

        <!-- Bottom: EXPENSE TRACKER -->
        <text x="70" y="116" text-anchor="middle" font-size="9" font-weight="800" fill="#64748b" letter-spacing="3">EXPENSE TRACKER</text>
      </g>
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
    { id: '#logo-w1', file: 'white_logo_1_option_c.png' },
    { id: '#logo-w2', file: 'white_logo_2_framed.png' },
    { id: '#logo-w3', file: 'white_logo_3_smart_focus.png' },
    { id: '#logo-w4', file: 'white_logo_4_groww_wave.png' }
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
