import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

function getB64(fileName) {
  const filePath = path.join(outDir, fileName);
  const data = fs.readFileSync(filePath);
  return `data:image/png;base64,${data.toString('base64')}`;
}

const logo1B64 = getB64('new_logo_1_inner_brand.png');
const logo2B64 = getB64('new_logo_2_vibrant_snapchat.png');
const logo3B64 = getB64('new_logo_3_clean_white_playstore.png');
const logo4B64 = getB64('new_logo_4_3d_rupee_coin.png');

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
    background: #06090f;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 1200px;
  }
  .header {
    text-align: center;
    margin-bottom: 30px;
  }
  .header h1 {
    font-size: 32px;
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
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    width: 100%;
    margin-bottom: 36px;
  }
  .card {
    background: linear-gradient(180deg, rgba(30, 41, 59, 0.45) 0%, rgba(15, 23, 42, 0.8) 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 24px;
    padding: 24px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.4);
  }
  .badge {
    padding: 4px 12px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
  }
  .badge-1 { background: rgba(0, 229, 255, 0.15); color: #00e5ff; border: 1px solid rgba(0, 229, 255, 0.3); }
  .badge-2 { background: rgba(0, 230, 118, 0.15); color: #00e676; border: 1px solid rgba(0, 230, 118, 0.3); }
  .badge-3 { background: rgba(255, 255, 255, 0.15); color: #ffffff; border: 1px solid rgba(255, 255, 255, 0.3); }
  .badge-4 { background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }

  .icon-img-wrap {
    width: 135px;
    height: 135px;
    border-radius: 30px;
    overflow: hidden;
    margin-bottom: 18px;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    background: #000;
  }
  .icon-img-wrap.white-wrap {
    background: #fff;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(0, 0, 0, 0.1);
  }
  .icon-img-wrap img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
  }

  .card-title {
    font-size: 16px;
    font-weight: 700;
    color: #f8fafc;
    margin-bottom: 8px;
  }
  .card-desc {
    font-size: 12px;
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
    gap: 50px;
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
    <h1>4 Brand-New Distinct App Icon Directions</h1>
    <p>Completely redesigned styles featuring authentic inner branding, vibrant tiles, and clean white bases</p>
  </div>

  <div class="grid">
    <!-- OPTION 1 -->
    <div class="card">
      <div class="badge badge-1">Option 1 • Authentic Inner Logo</div>
      <div class="icon-img-wrap">
        <img src="${logo1B64}" />
      </div>
      <div class="card-title">SE Brand Monogram</div>
      <div class="card-desc">
        The exact inner logo from your splash screen & header! Bold 'SE' with your signature teal curved swoosh, terminal beacon, and 'TRACKER'.
      </div>
    </div>

    <!-- OPTION 2 -->
    <div class="card">
      <div class="badge badge-2">Option 2 • Snapchat / WhatsApp Style</div>
      <div class="icon-img-wrap">
        <img src="${logo2B64}" />
      </div>
      <div class="card-title">Vibrant Emerald Wallet</div>
      <div class="card-desc">
        Solid bright emerald-to-cyan gradient background with a crisp white 3D Smart Wallet and soaring growth arrow. Pops instantly on any phone!
      </div>
    </div>

    <!-- OPTION 3 -->
    <div class="card">
      <div class="badge badge-3">Option 3 • GPay / Groww Play Store</div>
      <div class="icon-img-wrap white-wrap">
        <img src="${logo3B64}" />
      </div>
      <div class="card-title">Clean White Minimalist</div>
      <div class="card-desc">
        Official Play Store style used by Google Pay & Groww. Pure clean white tile with floating 3D dual-tone emerald & cyan financial wings.
      </div>
    </div>

    <!-- OPTION 4 -->
    <div class="card">
      <div class="badge badge-4">Option 4 • Rupee Growth Coin</div>
      <div class="icon-img-wrap">
        <img src="${logo4B64}" />
      </div>
      <div class="card-title">Neo-Bank 3D Vault</div>
      <div class="card-desc">
        A dark luxury fintech coin embossed with the iconic Rupee (₹) currency symbol and an ascending neon laser growth trajectory beam.
      </div>
    </div>
  </div>

  <div class="preview-section">
    <div class="preview-title">Real Phone Home Screen Preview (68×68px)</div>
    <div class="homescreen-row">
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${logo1B64}"/></div>
        <div class="homescreen-label">Option 1</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${logo2B64}"/></div>
        <div class="homescreen-label">Option 2</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${logo3B64}"/></div>
        <div class="homescreen-label">Option 3</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${logo4B64}"/></div>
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

  const dest = path.join(outDir, 'new_logos_showcase.png');
  await page.screenshot({ path: dest });
  console.log('Saved showcase to', dest);

  await browser.close();
}

run().catch(console.error);
