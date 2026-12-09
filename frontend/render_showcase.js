import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const showcaseHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    margin: 0;
    padding: 40px;
    background: #06090f;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  h1 {
    font-size: 28px;
    font-weight: 800;
    margin: 0 0 10px 0;
    background: linear-gradient(135deg, #ffffff 0%, #94a3b8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  p.subtitle {
    font-size: 15px;
    color: #64748b;
    margin: 0 0 40px 0;
  }
  .options-grid {
    display: flex;
    gap: 36px;
    justify-content: center;
  }
  .option-card {
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 28px;
    padding: 30px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 260px;
    text-align: center;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  }
  .icon-preview {
    width: 140px;
    height: 140px;
    margin-bottom: 20px;
    border-radius: 34px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }
  .badge {
    background: rgba(56, 189, 248, 0.12);
    color: #38bdf8;
    border: 1px solid rgba(56, 189, 248, 0.25);
    padding: 4px 12px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    margin-bottom: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 8px;
    color: #f1f5f9;
  }
  .desc {
    font-size: 13px;
    color: #94a3b8;
    line-height: 1.5;
  }

  /* OPT A */
  .preview-a {
    background: linear-gradient(145deg, #070b12 0%, #0d1527 50%, #05080f 100%);
    box-shadow: inset 0 0 0 1.5px rgba(0, 229, 255, 0.3), 0 12px 30px rgba(0, 0, 0, 0.6);
  }

  /* OPT B */
  .preview-b {
    background: radial-gradient(circle at 50% 35%, #132238 0%, #080d16 75%, #04070c 100%);
    box-shadow: inset 0 0 0 1.5px rgba(0, 214, 143, 0.3), 0 12px 30px rgba(0, 0, 0, 0.6);
  }

  /* OPT C */
  .preview-c {
    background: linear-gradient(135deg, #09101d 0%, #111e33 60%, #060a12 100%);
    box-shadow: inset 0 0 0 1.5px rgba(56, 189, 248, 0.3), 0 12px 30px rgba(0, 0, 0, 0.6);
  }
</style>
</head>
<body>

  <h1>Smart Expense Tracker - Outer App Icon Concepts</h1>
  <p class="subtitle">Designed to perfectly match your inner signature swoosh, emerald dot & midnight theme</p>

  <div class="options-grid">

    <!-- OPTION A -->
    <div class="option-card">
      <div class="badge">Option A (Recommended)</div>
      <div class="icon-preview preview-a">
        <svg width="120" height="120" viewBox="0 0 108 108" fill="none">
          <defs>
            <radialGradient id="glowA" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="swooshGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00d084"/>
              <stop offset="50%" stop-color="#00e5ff"/>
              <stop offset="100%" stop-color="#38bdf8"/>
            </linearGradient>
          </defs>
          <circle cx="54" cy="54" r="46" fill="url(#glowA)"/>
          <rect x="18" y="18" width="72" height="72" rx="22" fill="#0f192c" fill-opacity="0.75" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
          <path d="M 66 35 L 45 35 C 40 35 37 38 37 42 C 37 46 41 49 46 50 L 61 52 C 67 54 70 57 70 62 C 70 67 67 71 60 71 L 39 71"
                stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 24 68 C 42 76, 68 66, 82 43" stroke="url(#swooshGradA)" stroke-width="5.2" stroke-linecap="round"/>
          <circle cx="83" cy="41" r="5" fill="#00e5ff"/>
          <circle cx="83" cy="41" r="2.5" fill="#ffffff"/>
        </svg>
      </div>
      <div class="title">Fintech Monogram 'S'</div>
      <div class="desc">Bold stylized 'S' with your signature upward cyan/emerald growth curve and glowing terminal dot. High visibility.</div>
    </div>

    <!-- OPTION B -->
    <div class="option-card">
      <div class="badge">Option B</div>
      <div class="icon-preview preview-b">
        <svg width="120" height="120" viewBox="0 0 108 108" fill="none">
          <defs>
            <radialGradient id="glowB" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#00d084" stop-opacity="0.25"/>
              <stop offset="100%" stop-color="#00d084" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="emeraldGradB" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#00b894"/>
              <stop offset="100%" stop-color="#00d084"/>
            </linearGradient>
          </defs>
          <circle cx="54" cy="54" r="48" fill="url(#glowB)"/>
          <text x="25" y="58" font-size="34" font-weight="900" fill="#ffffff" letter-spacing="-1">S</text>
          <text x="50" y="58" font-size="34" font-weight="900" fill="#38bdf8" letter-spacing="-1">E</text>
          <path d="M 20 68 C 42 82, 70 82, 86 64" stroke="url(#emeraldGradB)" stroke-width="5" stroke-linecap="round"/>
          <circle cx="88.5" cy="62" r="5" fill="#00d084"/>
          <circle cx="88.5" cy="62" r="2" fill="#ffffff"/>
          <text x="32" y="88" font-size="7.5" font-weight="700" fill="#94a3b8" letter-spacing="3.5">TRACKER</text>
        </svg>
      </div>
      <div class="title">'SE' Signature Brand</div>
      <div class="desc">The exact Smart Expense inner wordmark translated into a dual-letter monogram with emerald swoosh and TRACKER tagline.</div>
    </div>

    <!-- OPTION C -->
    <div class="option-card">
      <div class="badge">Option C</div>
      <div class="icon-preview preview-c">
        <svg width="120" height="120" viewBox="0 0 108 108" fill="none">
          <defs>
            <linearGradient id="neonGradC" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="50%" stop-color="#00e5ff"/>
              <stop offset="100%" stop-color="#00d084"/>
            </linearGradient>
          </defs>
          <path d="M 54 18 L 84 28 C 84 56 68 78 54 86 C 40 78 24 56 24 28 Z" fill="#0f192c" stroke="rgba(56, 189, 248, 0.3)" stroke-width="2"/>
          <path d="M 42 36 L 66 36 M 42 43 L 64 43 M 42 36 L 42 56 C 48 56 56 55 58 48 C 60 41 50 36 42 36 Z M 48 54 L 66 72"
                stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 28 66 C 45 74, 68 66, 80 44" stroke="url(#neonGradC)" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="81.5" cy="42" r="4.5" fill="#00e5ff"/>
          <circle cx="81.5" cy="42" r="2" fill="#ffffff"/>
        </svg>
      </div>
      <div class="title">Rupee Shield & Arc</div>
      <div class="desc">A minimalist fintech security shield featuring the Rupee symbol and the neon growth arc. Ultra crisp.</div>
    </div>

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

  const page = await browser.newPage({ viewport: { width: 1000, height: 500 } });
  await page.setContent(showcaseHtml);
  const dest = path.join(outDir, 'app_icon_showcase.png');
  await page.screenshot({ path: dest });
  console.log(`Saved showcase to ${dest}`);
  await browser.close();
}

main().catch(console.error);
