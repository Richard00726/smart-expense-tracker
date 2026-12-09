import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

function getB64(fileName) {
  const filePath = path.join(outDir, fileName);
  const data = fs.readFileSync(filePath);
  return `data:image/png;base64,${data.toString('base64')}`;
}

const squircleB64 = getB64('option_c_white_squircle.png');
const circleB64 = getB64('option_c_white_circle.png');
const wideB64 = getB64('option_c_white_frameless.png');

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 35px 30px;
    background: #06090f;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 1100px;
  }
  .header {
    text-align: center;
    margin-bottom: 30px;
  }
  .header h1 {
    font-size: 30px;
    font-weight: 800;
    margin: 0 0 8px 0;
    background: linear-gradient(135deg, #ffffff 30%, #00e5ff 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .header p {
    font-size: 15px;
    color: #94a3b8;
    margin: 0;
  }

  .grid {
    display: flex;
    gap: 26px;
    justify-content: center;
    width: 100%;
    margin-bottom: 36px;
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
    width: 320px;
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.4);
  }
  .card.featured {
    border: 1.5px solid rgba(0, 229, 255, 0.4);
    background: linear-gradient(180deg, rgba(14, 165, 233, 0.12) 0%, rgba(15, 23, 42, 0.9) 100%);
    box-shadow: 0 16px 36px rgba(0, 229, 255, 0.15);
  }
  .badge {
    padding: 4px 14px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
  }
  .badge-featured { background: rgba(0, 229, 255, 0.2); color: #00e5ff; border: 1px solid rgba(0, 229, 255, 0.4); }
  .badge-alt { background: rgba(255, 255, 255, 0.1); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.2); }

  .icon-img-wrap {
    width: 150px;
    height: 150px;
    border-radius: 34px;
    overflow: hidden;
    margin-bottom: 18px;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    background: #fff;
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
    font-size: 13px;
    color: #94a3b8;
    line-height: 1.45;
  }

  .preview-section {
    width: 100%;
    background: rgba(15, 23, 42, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 24px;
    padding: 22px 30px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .preview-title {
    font-size: 13px;
    font-weight: 700;
    color: #cbd5e1;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 18px;
  }
  .homescreen-row {
    display: flex;
    gap: 60px;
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
  }
</style>
</head>
<body>

  <div class="header">
    <h1>Option C: Inside Dark Obsidian • Outside Pure White</h1>
    <p>Pure clean white outer canvas with floating dark obsidian fintech card, signature swoosh & glowing beacon</p>
  </div>

  <div class="grid">
    <!-- OPTION C1: FLOATING SQUIRCLE -->
    <div class="card featured">
      <div class="badge badge-featured">Recommended (Squircle Badge) ⭐</div>
      <div class="icon-img-wrap">
        <img src="${squircleB64}" />
      </div>
      <div class="card-title">Pure White + Dark Squircle</div>
      <div class="card-desc">
        Pure white outer launcher background with an inner floating obsidian card containing <strong>Smart EXPENSE</strong>, the emerald/cyan swoosh & dot, and mint TRACKER.
      </div>
    </div>

    <!-- OPTION C2: CIRCLE EMBLEM -->
    <div class="card">
      <div class="badge badge-alt">Circular Badge Variant</div>
      <div class="icon-img-wrap">
        <img src="${circleB64}" />
      </div>
      <div class="card-title">Pure White + Dark Circle</div>
      <div class="card-desc">
        Pure white outer canvas featuring a floating circular dark coin/emblem. Perfect for Android round icon mode.
      </div>
    </div>

    <!-- OPTION C3: SLENDER WHITE MARGIN -->
    <div class="card">
      <div class="badge badge-alt">Framed Wide Card Variant</div>
      <div class="icon-img-wrap">
        <img src="${wideB64}" />
      </div>
      <div class="card-title">White Border Frame</div>
      <div class="card-desc">
        A crisp pure white outer framing border surrounding the full-size dark obsidian card with maximum typography visibility.
      </div>
    </div>
  </div>

  <div class="preview-section">
    <div class="preview-title">Real Phone Home Screen Scale (68×68px)</div>
    <div class="homescreen-row">
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${squircleB64}"/></div>
        <div class="homescreen-label">White + Squircle</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${circleB64}"/></div>
        <div class="homescreen-label">White + Circle</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${wideB64}"/></div>
        <div class="homescreen-label">White Frame</div>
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

  const page = await browser.newPage({ viewport: { width: 1100, height: 750 } });
  await page.setContent(html);

  const dest = path.join(outDir, 'option_c_white_showcase.png');
  await page.screenshot({ path: dest });
  console.log('Saved showcase to', dest);

  await browser.close();
}

run().catch(console.error);
