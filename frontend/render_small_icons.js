import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { margin: 0; background: transparent; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  .canvas {
    width: 512px; height: 512px;
    background: #ffffff;
    display: flex; align-items: center; justify-content: center;
    border-radius: 115px;
    box-shadow: inset 0 0 0 2px rgba(0,0,0,0.06);
    overflow: hidden;
  }
</style>
</head>
<body>

  <!-- S1: BALANCED SMALL FONT (OPTION W2 PROPORTIONED) -->
  <div id="icon-s1" class="canvas">
    <svg width="440" height="440" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="gS1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>
        <linearGradient id="borderS1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 208, 132, 0.45)"/>
          <stop offset="100%" stop-color="rgba(0, 180, 216, 0.45)"/>
        </linearGradient>
      </defs>

      <rect x="28" y="28" width="104" height="104" rx="28" fill="#ffffff" stroke="url(#borderS1)" stroke-width="2"/>

      <text x="80" y="62" text-anchor="middle" font-size="15" font-weight="900" fill="#090e17" letter-spacing="-0.2">Smart</text>
      <text x="80" y="77" text-anchor="middle" font-size="10.8" font-weight="800" fill="#475569" letter-spacing="1.5">EXPENSE</text>

      <path d="M 38 90 C 58 100, 92 100, 114 82" stroke="url(#gS1)" stroke-width="4.6" stroke-linecap="round"/>
      <circle cx="116" cy="80.5" r="4.6" fill="#00b4d8"/>
      <circle cx="116" cy="80.5" r="2.2" fill="#ffffff"/>

      <text x="80" y="115" text-anchor="middle" font-size="8.8" font-weight="800" fill="#00d084" letter-spacing="3.2">TRACKER</text>
    </svg>
  </div>

  <!-- S2: EXTRA COMPACT SMALL FONT -->
  <div id="icon-s2" class="canvas">
    <svg width="440" height="440" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="gS2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>
        <linearGradient id="borderS2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 208, 132, 0.35)"/>
          <stop offset="100%" stop-color="rgba(0, 180, 216, 0.35)"/>
        </linearGradient>
      </defs>

      <rect x="34" y="34" width="92" height="92" rx="24" fill="#ffffff" stroke="url(#borderS2)" stroke-width="1.8"/>

      <text x="80" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#090e17" letter-spacing="-0.2">Smart</text>
      <text x="80" y="78" text-anchor="middle" font-size="9" font-weight="800" fill="#475569" letter-spacing="1.2">EXPENSE</text>

      <path d="M 42 89 C 60 98, 90 98, 110 82" stroke="url(#gS2)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="111.5" cy="81" r="4" fill="#00b4d8"/>
      <circle cx="111.5" cy="81" r="1.8" fill="#ffffff"/>

      <text x="80" y="112" text-anchor="middle" font-size="7.5" font-weight="800" fill="#00d084" letter-spacing="2.8">TRACKER</text>
    </svg>
  </div>

  <!-- S3: FRAMELESS CLEAN PURE WHITE -->
  <div id="icon-s3" class="canvas">
    <svg width="440" height="440" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="gS3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00c853"/>
          <stop offset="100%" stop-color="#0091ea"/>
        </linearGradient>
      </defs>

      <text x="80" y="62" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a" letter-spacing="-0.3">Smart</text>
      <text x="80" y="78" text-anchor="middle" font-size="11" font-weight="800" fill="#64748b" letter-spacing="1.8">EXPENSE</text>

      <path d="M 36 91 C 58 102, 94 102, 118 83" stroke="url(#gS3)" stroke-width="4.8" stroke-linecap="round"/>
      <circle cx="120" cy="81.5" r="4.8" fill="#0091ea"/>
      <circle cx="120" cy="81.5" r="2.2" fill="#ffffff"/>

      <text x="80" y="117" text-anchor="middle" font-size="9" font-weight="800" fill="#00b894" letter-spacing="3.5">TRACKER</text>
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
    { id: '#icon-s1', file: 'icon_s1_balanced.png' },
    { id: '#icon-s2', file: 'icon_s2_extra_compact.png' },
    { id: '#icon-s3', file: 'icon_s3_frameless.png' }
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
