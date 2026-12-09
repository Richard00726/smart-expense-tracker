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
    background: radial-gradient(circle at 50% 40%, #152238 0%, #090e17 70%, #04070c 100%);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  }
</style>
</head>
<body>

  <!-- PRIMARY REQUEST: Option A with 'Smart' replacing 'SE' (Title Case) -->
  <div id="smart-logo-primary" class="icon-canvas">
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

      <!-- 'Smart' as a small, elegant modern font replacing 'SE' -->
      <text x="70" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff" letter-spacing="0.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

      <!-- Signature Curved Swoosh (Exact from App) -->
      <path d="M 28 80 C 54 90, 88 90, 110 72" stroke="url(#swooshGrad1)" stroke-width="5" stroke-linecap="round"/>

      <!-- Signature Glowing Terminal Dot -->
      <circle cx="112" cy="70" r="5" fill="#00e5ff" filter="url(#dotGlow)"/>
      <circle cx="112" cy="70" r="2.5" fill="#ffffff"/>

      <!-- Micro Subtitle: TRACKER -->
      <text x="70" y="104" text-anchor="middle" font-size="10" font-weight="800" fill="#94a3b8" letter-spacing="4.5">TRACKER</text>
    </svg>
  </div>

  <!-- VARIANT B: 'SMART' in sleek uppercase tracked font -->
  <div id="smart-logo-caps" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
        <filter id="dotGlow2" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Glass Badge Frame -->
      <rect x="18" y="18" width="104" height="104" rx="28" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/>

      <!-- 'SMART' in uppercase -->
      <text x="70" y="65" text-anchor="middle" font-size="17" font-weight="900" fill="#ffffff" letter-spacing="3.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">SMART</text>

      <!-- Signature Curved Swoosh -->
      <path d="M 28 79 C 54 89, 88 89, 110 71" stroke="url(#swooshGrad2)" stroke-width="5" stroke-linecap="round"/>

      <!-- Signature Glowing Terminal Dot -->
      <circle cx="112" cy="69" r="5" fill="#00e5ff" filter="url(#dotGlow2)"/>
      <circle cx="112" cy="69" r="2.5" fill="#ffffff"/>

      <!-- Micro Subtitle: EXPENSE TRACKER -->
      <text x="70" y="103" text-anchor="middle" font-size="8.5" font-weight="800" fill="#94a3b8" letter-spacing="2.5">EXPENSE TRACKER</text>
    </svg>
  </div>

  <!-- VARIANT C: 'Smart Expense' (Dual-Line Inner Logo Layout) -->
  <div id="smart-logo-full" class="icon-canvas">
    <svg width="440" height="440" viewBox="0 0 140 140" fill="none">
      <defs>
        <linearGradient id="swooshGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
        <filter id="dotGlow3" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <rect x="18" y="18" width="104" height="104" rx="28" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/>

      <!-- 'Smart Expense' -->
      <text x="70" y="55" text-anchor="middle" font-size="14.5" font-weight="800" fill="#ffffff" letter-spacing="0.5">Smart</text>
      <text x="70" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#94a3b8" letter-spacing="1">EXPENSE</text>

      <path d="M 28 82 C 54 91, 88 91, 110 74" stroke="url(#swooshGrad3)" stroke-width="4.8" stroke-linecap="round"/>

      <circle cx="112" cy="72" r="5" fill="#00e5ff" filter="url(#dotGlow3)"/>
      <circle cx="112" cy="72" r="2.5" fill="#ffffff"/>

      <text x="70" y="104" text-anchor="middle" font-size="9" font-weight="800" fill="#00d084" letter-spacing="3.5">TRACKER</text>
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
    { id: '#smart-logo-primary', file: 'smart_logo_titlecase.png' },
    { id: '#smart-logo-caps', file: 'smart_logo_uppercase.png' },
    { id: '#smart-logo-full', file: 'smart_logo_full.png' }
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
