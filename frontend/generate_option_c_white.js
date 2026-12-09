import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const html = `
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
    background: #ffffff; /* OUTSIDE IS PURE WHITE */
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.05);
  }
</style>
</head>
<body>

  <!-- DESIGN 1: Floating Dark Squircle Card on Pure White Base (Exact Option C Layout) -->
  <div id="option-c-squircle" class="icon-canvas">
    <svg width="512" height="512" viewBox="0 0 160 160" fill="none">
      <defs>
        <!-- Swoosh Gradient: Emerald to Cyan -->
        <linearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>

        <!-- Inner Dark Card Gradient -->
        <radialGradient id="innerDarkGrad" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#15243b"/>
          <stop offset="60%" stop-color="#0b111e"/>
          <stop offset="100%" stop-color="#05080f"/>
        </radialGradient>

        <!-- Floating Shadow under Dark Card -->
        <filter id="cardShadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="rgba(11, 17, 30, 0.38)"/>
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0, 229, 255, 0.12)"/>
        </filter>

        <!-- Glowing Terminal Dot Filter -->
        <filter id="dotGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Inside Floating Dark Obsidian Squircle Card -->
      <rect x="22" y="22" width="116" height="116" rx="32" 
            fill="url(#innerDarkGrad)" 
            stroke="rgba(255, 255, 255, 0.1)" 
            stroke-width="1.5" 
            filter="url(#cardShadow)"/>

      <!-- Inner Subtle Border Arc -->
      <rect x="23" y="23" width="114" height="114" rx="31" 
            fill="none" 
            stroke="rgba(0, 229, 255, 0.12)" 
            stroke-width="1"/>

      <!-- 'Smart' Typography -->
      <text x="80" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#ffffff" letter-spacing="0.5">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="80" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#94a3b8" letter-spacing="1.2">EXPENSE</text>

      <!-- Signature Curved Swoosh (Emerald to Cyan) -->
      <path d="M 36 90 C 62 100, 98 100, 122 81" stroke="url(#swooshGrad)" stroke-width="5.2" stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="124" cy="79" r="5.5" fill="#00e5ff" filter="url(#dotGlow)"/>
      <circle cx="124" cy="79" r="2.8" fill="#ffffff"/>

      <!-- Subtitle: TRACKER in vibrant mint green -->
      <text x="80" y="116" text-anchor="middle" font-size="10.5" font-weight="800" fill="#00d084" letter-spacing="4">TRACKER</text>
    </svg>
  </div>

  <!-- DESIGN 2: Full-Bleed Dark Inner with crisp white outer border margin (App Store Badge style) -->
  <div id="option-c-rounded" class="icon-canvas">
    <svg width="512" height="512" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="swooshGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>

        <radialGradient id="innerDarkGrad2" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#172844"/>
          <stop offset="60%" stop-color="#0a101b"/>
          <stop offset="100%" stop-color="#04060b"/>
        </radialGradient>

        <filter id="circleShadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="rgba(10, 16, 27, 0.35)"/>
        </filter>

        <filter id="dotGlow2" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Inside Floating Dark Circle Badge -->
      <circle cx="80" cy="80" r="58" fill="url(#innerDarkGrad2)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.8" filter="url(#circleShadow)"/>
      <circle cx="80" cy="80" r="57" fill="none" stroke="rgba(0, 208, 132, 0.2)" stroke-width="1"/>

      <!-- 'Smart' Typography -->
      <text x="80" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#ffffff" letter-spacing="0.5">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="80" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#94a3b8" letter-spacing="1.2">EXPENSE</text>

      <!-- Signature Curved Swoosh -->
      <path d="M 37 90 C 62 100, 97 100, 120 81" stroke="url(#swooshGrad2)" stroke-width="5.2" stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="122" cy="79" r="5.5" fill="#00e5ff" filter="url(#dotGlow2)"/>
      <circle cx="122" cy="79" r="2.8" fill="#ffffff"/>

      <!-- Subtitle: TRACKER in mint -->
      <text x="80" y="115" text-anchor="middle" font-size="10.5" font-weight="800" fill="#00d084" letter-spacing="4">TRACKER</text>
    </svg>
  </div>

  <!-- DESIGN 3: Expanded Frame (Thicker White Outer Ring with Dark Core) -->
  <div id="option-c-wide" class="icon-canvas">
    <svg width="512" height="512" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="swooshGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>

        <radialGradient id="innerDarkGrad3" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#132035"/>
          <stop offset="65%" stop-color="#090f19"/>
          <stop offset="100%" stop-color="#030509"/>
        </radialGradient>

        <filter id="shadow3" x="-20%" y="-15%" width="140%" height="140%">
          <feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="rgba(0, 0, 0, 0.3)"/>
        </filter>

        <filter id="dotGlow3" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Inside Large Floating Squircle (Narrower White Border) -->
      <rect x="14" y="14" width="132" height="132" rx="36" 
            fill="url(#innerDarkGrad3)" 
            stroke="rgba(255, 255, 255, 0.12)" 
            stroke-width="2"
            filter="url(#shadow3)"/>

      <!-- 'Smart' Typography -->
      <text x="80" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff" letter-spacing="0.5">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="80" y="77" text-anchor="middle" font-size="14" font-weight="700" fill="#94a3b8" letter-spacing="1.2">EXPENSE</text>

      <!-- Signature Curved Swoosh -->
      <path d="M 33 92 C 60 103, 102 103, 127 82" stroke="url(#swooshGrad3)" stroke-width="5.5" stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="129" cy="80" r="5.8" fill="#00e5ff" filter="url(#dotGlow3)"/>
      <circle cx="129" cy="80" r="3" fill="#ffffff"/>

      <!-- Subtitle: TRACKER in mint -->
      <text x="80" y="118" text-anchor="middle" font-size="11" font-weight="800" fill="#00d084" letter-spacing="4.5">TRACKER</text>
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
  await page.setContent(html);

  const targets = [
    { id: '#option-c-squircle', file: 'option_c_white_squircle.png' },
    { id: '#option-c-rounded', file: 'option_c_white_circle.png' },
    { id: '#option-c-wide', file: 'option_c_white_frameless.png' }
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
