import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

// We will test 3 size scalings for Option W2:
// - Compact & Refined (Safe-zone 60% padding)
// - Ultra-Clean Minimalist
// - Small Font Balanced (Exactly what user asked)

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 35px 25px;
    background: #090e17;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 1200px;
  }
  .header { text-align: center; margin-bottom: 25px; }
  .header h1 { font-size: 28px; font-weight: 800; margin: 0 0 6px 0; color: #fff; }
  .header p { font-size: 14px; color: #94a3b8; margin: 0; }

  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    width: 100%;
    margin-bottom: 30px;
  }
  .card {
    background: rgba(30, 41, 59, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 20px;
    padding: 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .card.featured {
    border: 1.5px solid #00e5ff;
    box-shadow: 0 10px 25px rgba(0, 229, 255, 0.15);
  }
  .badge {
    padding: 3px 10px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    margin-bottom: 14px;
  }
  .badge-feat { background: rgba(0, 229, 255, 0.2); color: #00e5ff; }
  .badge-alt { background: rgba(255, 255, 255, 0.1); color: #e2e8f0; }

  .icon-preview-box {
    width: 140px;
    height: 140px;
    border-radius: 32px;
    overflow: hidden;
    margin-bottom: 16px;
    background: #ffffff;
    box-shadow: 0 12px 25px rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Real phone mask tests */
  .mask-row {
    display: flex;
    gap: 16px;
    margin-top: 14px;
    align-items: center;
  }
  .mask-circle { width: 52px; height: 52px; border-radius: 50%; overflow: hidden; background: #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
  .mask-squircle { width: 52px; height: 52px; border-radius: 14px; overflow: hidden; background: #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
  .mask-teardrop { width: 52px; height: 52px; border-radius: 50% 50% 50% 8px; overflow: hidden; background: #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }

  .title { font-size: 15px; font-weight: 700; margin-bottom: 6px; }
  .desc { font-size: 12px; color: #94a3b8; line-height: 1.4; }
</style>
</head>
<body>

  <div class="header">
    <h1>Fixed Outer Logo: Small Font & Android Safe-Zone Proportions</h1>
    <p>Reduced font size and generous padding so text and swoosh never get cut off by phone icon masks</p>
  </div>

  <div class="grid">
    <!-- OPTION S1: Balanced Compact Small Font (Recommended) -->
    <div class="card featured">
      <div class="badge badge-feat">Version S1 (Recommended ⭐)</div>
      <div class="icon-preview-box" id="preview-s1">
        <svg width="100%" height="100%" viewBox="0 0 160 160" fill="none">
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

          <!-- Safe-zone Squircle Frame (Width 100 out of 160 = 62% safe zone) -->
          <rect x="30" y="30" width="100" height="100" rx="26" fill="#ffffff" stroke="url(#borderS1)" stroke-width="2"/>

          <!-- Small 'Smart' -->
          <text x="80" y="62" text-anchor="middle" font-size="14.5" font-weight="900" fill="#090e17" letter-spacing="-0.2" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

          <!-- Small 'EXPENSE' -->
          <text x="80" y="77" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569" letter-spacing="1.5">EXPENSE</text>

          <!-- Graceful Curved Swoosh -->
          <path d="M 38 90 C 58 100, 92 100, 114 82" stroke="url(#gS1)" stroke-width="4.5" stroke-linecap="round"/>

          <!-- Terminal Dot -->
          <circle cx="116" cy="80.5" r="4.5" fill="#00b4d8"/>
          <circle cx="116" cy="80.5" r="2.2" fill="#ffffff"/>

          <!-- Small 'TRACKER' -->
          <text x="80" y="114" text-anchor="middle" font-size="8.5" font-weight="800" fill="#00d084" letter-spacing="3.2">TRACKER</text>
        </svg>
      </div>
      <div class="title">Balanced Small Font (S1)</div>
      <div class="desc">
        Small, elegant typography with 100% safe-zone margin. Completely protected from Android circular or rounded phone masks.
      </div>
      <div class="mask-row">
        <div class="mask-circle" id="s1-circle"></div>
        <div class="mask-squircle" id="s1-squircle"></div>
        <div class="mask-teardrop" id="s1-teardrop"></div>
      </div>
    </div>

    <!-- OPTION S2: Ultra-Compact Minimal (Even Smaller Font) -->
    <div class="card">
      <div class="badge badge-alt">Version S2 (Extra Compact)</div>
      <div class="icon-preview-box" id="preview-s2">
        <svg width="100%" height="100%" viewBox="0 0 160 160" fill="none">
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
      <div class="title">Extra Compact (S2)</div>
      <div class="desc">
        Very small micro-typography with extra-wide breathing room, exactly like official banking apps.
      </div>
      <div class="mask-row">
        <div class="mask-circle" id="s2-circle"></div>
        <div class="mask-squircle" id="s2-squircle"></div>
        <div class="mask-teardrop" id="s2-teardrop"></div>
      </div>
    </div>

    <!-- OPTION S3: Frameless Floating Small Font on Pure White -->
    <div class="card">
      <div class="badge badge-alt">Version S3 (Frameless Clean)</div>
      <div class="icon-preview-box" id="preview-s3">
        <svg width="100%" height="100%" viewBox="0 0 160 160" fill="none">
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
      <div class="title">Frameless Pure White (S3)</div>
      <div class="desc">
        No inner frame rectangle to compete with the phone's icon mask. Pure, clean small typography and swoosh floating on white.
      </div>
      <div class="mask-row">
        <div class="mask-circle" id="s3-circle"></div>
        <div class="mask-squircle" id="s3-squircle"></div>
        <div class="mask-teardrop" id="s3-teardrop"></div>
      </div>
    </div>
  </div>

  <script>
    // Copy svg content into small mask preview elements
    ['s1', 's2', 's3'].forEach(id => {
      const svg = document.querySelector('#preview-' + id + ' svg').outerHTML;
      ['circle', 'squircle', 'teardrop'].forEach(m => {
        const el = document.getElementById(id + '-' + m);
        if (el) el.innerHTML = svg;
      });
    });
  </script>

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

  const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });
  await page.setContent(html);

  const dest = path.join(outDir, 'fixed_small_font_icons_showcase.png');
  await page.screenshot({ path: dest });
  console.log('Saved showcase to', dest);

  await browser.close();
}

main().catch(console.error);
