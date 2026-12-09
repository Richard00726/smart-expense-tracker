import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

function getB64(fileName) {
  const filePath = path.join(outDir, fileName);
  const data = fs.readFileSync(filePath);
  return `data:image/png;base64,${data.toString('base64')}`;
}

const growwB64 = getB64('icon_style_groww.png');
const gpayB64 = getB64('icon_style_gpay.png');
const snapB64 = getB64('icon_style_silhouette.png');
const credB64 = getB64('icon_style_cred.png');

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 40px 30px;
    background: #070a12;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 1200px;
  }
  .header {
    text-align: center;
    margin-bottom: 35px;
  }
  .header h1 {
    font-size: 32px;
    font-weight: 800;
    margin: 0 0 10px 0;
    background: linear-gradient(135deg, #ffffff 30%, #38bdf8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.5px;
  }
  .header p {
    font-size: 15px;
    color: #94a3b8;
    margin: 0;
  }

  /* 4 Option Grid */
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 22px;
    width: 100%;
    margin-bottom: 45px;
  }
  .card {
    background: linear-gradient(180deg, rgba(30, 41, 59, 0.45) 0%, rgba(15, 23, 42, 0.8) 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 24px;
    padding: 26px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    position: relative;
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.4);
  }
  .badge {
    padding: 4px 12px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 18px;
  }
  .badge-groww {
    background: rgba(0, 208, 132, 0.15);
    color: #00d084;
    border: 1px solid rgba(0, 208, 132, 0.3);
  }
  .badge-gpay {
    background: rgba(56, 189, 248, 0.15);
    color: #38bdf8;
    border: 1px solid rgba(56, 189, 248, 0.3);
  }
  .badge-snap {
    background: rgba(250, 204, 21, 0.15);
    color: #facc15;
    border: 1px solid rgba(250, 204, 21, 0.3);
  }
  .badge-cred {
    background: rgba(168, 85, 247, 0.15);
    color: #c084fc;
    border: 1px solid rgba(168, 85, 247, 0.3);
  }

  .icon-img-wrap {
    width: 130px;
    height: 130px;
    border-radius: 30px;
    overflow: hidden;
    margin-bottom: 20px;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    background: #000;
  }
  .icon-img-wrap img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
  }

  .card-title {
    font-size: 17px;
    font-weight: 700;
    color: #f8fafc;
    margin-bottom: 8px;
  }
  .card-desc {
    font-size: 12.5px;
    color: #94a3b8;
    line-height: 1.45;
  }

  /* Phone Mockup Row */
  .preview-section {
    width: 100%;
    background: rgba(15, 23, 42, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 24px;
    padding: 26px 30px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .preview-title {
    font-size: 14px;
    font-weight: 700;
    color: #cbd5e1;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 22px;
  }
  .homescreen-row {
    display: flex;
    gap: 48px;
    justify-content: center;
    align-items: center;
  }
  .homescreen-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .homescreen-icon {
    width: 68px;
    height: 68px;
    border-radius: 17px;
    overflow: hidden;
    box-shadow: 0 8px 20px rgba(0,0,0,0.5);
  }
  .homescreen-icon img {
    width: 100%;
    height: 100%;
    display: block;
  }
  .homescreen-label {
    font-size: 12px;
    font-weight: 500;
    color: #e2e8f0;
    letter-spacing: 0.2px;
  }
</style>
</head>
<body>

  <div class="header">
    <h1>Smart Expense Tracker • Launcher App Icon Designs</h1>
    <p>Ultra-clean, modern iconic designs inspired by Groww, GPay, and high-impact silhouettes</p>
  </div>

  <div class="grid">
    <!-- OPTION 1: GROWW STYLE -->
    <div class="card">
      <div class="badge badge-groww">Option 1 • Groww Style</div>
      <div class="icon-img-wrap">
        <img src="${growwB64}" />
      </div>
      <div class="card-title">Dual Wave Growth</div>
      <div class="card-desc">
        Inspired by the Groww app header. Fluid overlapping waves in emerald mint & vibrant cyan symbolizing seamless cash and digital flow.
      </div>
    </div>

    <!-- OPTION 2: GPAY STYLE -->
    <div class="card">
      <div class="badge badge-gpay">Option 2 • GPay Style</div>
      <div class="icon-img-wrap">
        <img src="${gpayB64}" />
      </div>
      <div class="card-title">Interlocking Loops</div>
      <div class="card-desc">
        Inspired by Google Pay's iconic ribbon geometry. Continuous emerald (Cash) and cyan (UPI) loops unified with a central glowing core.
      </div>
    </div>

    <!-- OPTION 3: SNAPCHAT / HIGH CONTRAST SILHOUETTE -->
    <div class="card">
      <div class="badge badge-snap">Option 3 • Bold Silhouette</div>
      <div class="icon-img-wrap">
        <img src="${snapB64}" />
      </div>
      <div class="card-title">Neon Prism Ribbon</div>
      <div class="card-desc">
        Bold, high-contrast silhouette like Snapchat. Thick neon cyan-to-emerald gradient S-ribbon with an apex beacon that pops on any wallpaper.
      </div>
    </div>

    <!-- OPTION 4: CRED STYLE -->
    <div class="card">
      <div class="badge badge-cred">Option 4 • Minimalist Monogram</div>
      <div class="icon-img-wrap">
        <img src="${credB64}" />
      </div>
      <div class="card-title">Fintech Squircle</div>
      <div class="card-desc">
        Architectural dark squircle with crisp white monogram cut through by an ascending neon green/blue financial trajectory beam.
      </div>
    </div>
  </div>

  <!-- Android Home Screen Mockup -->
  <div class="preview-section">
    <div class="preview-title">Real Android Home Screen Appearance (68×68px)</div>
    <div class="homescreen-row">
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${growwB64}"/></div>
        <div class="homescreen-label">Option 1</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${gpayB64}"/></div>
        <div class="homescreen-label">Option 2</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${snapB64}"/></div>
        <div class="homescreen-label">Option 3</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${credB64}"/></div>
        <div class="homescreen-label">Option 4</div>
      </div>
    </div>
  </div>

</body>
</html>
`;

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });
  await page.setContent(html);

  const dest = path.join(outDir, 'popular_icons_showcase.png');
  await page.screenshot({ path: dest });
  console.log('Saved showcase to', dest);

  await browser.close();
}

run().catch(console.error);
