import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

function getB64(fileName) {
  const filePath = path.join(outDir, fileName);
  const data = fs.readFileSync(filePath);
  return `data:image/png;base64,${data.toString('base64')}`;
}

const w1B64 = getB64('white_logo_1_option_c.png');
const w2B64 = getB64('white_logo_2_framed.png');
const w3B64 = getB64('white_logo_3_smart_focus.png');
const w4B64 = getB64('white_logo_4_groww_wave.png');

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
  .header {
    text-align: center;
    margin-bottom: 30px;
  }
  .header h1 {
    font-size: 32px;
    font-weight: 800;
    margin: 0 0 8px 0;
    background: linear-gradient(135deg, #ffffff 40%, #00e5ff 100%);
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
  .card.featured {
    border: 1.5px solid rgba(0, 229, 255, 0.4);
    background: linear-gradient(180deg, rgba(14, 165, 233, 0.12) 0%, rgba(15, 23, 42, 0.9) 100%);
    box-shadow: 0 16px 36px rgba(0, 229, 255, 0.15);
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
  .badge-featured { background: rgba(0, 229, 255, 0.2); color: #00e5ff; border: 1px solid rgba(0, 229, 255, 0.4); }
  .badge-alt { background: rgba(255, 255, 255, 0.1); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.2); }

  .icon-img-wrap {
    width: 135px;
    height: 135px;
    border-radius: 30px;
    overflow: hidden;
    margin-bottom: 18px;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(0, 0, 0, 0.08);
    background: #ffffff;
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
    font-size: 12.5px;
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
    <h1>Pure White Background App Icon Designs</h1>
    <p>Clean, crisp pure white tile with Option C branding, dynamic emerald-cyan swoosh & glowing beacon</p>
  </div>

  <div class="grid">
    <!-- OPTION W1 -->
    <div class="card featured">
      <div class="badge badge-featured">Option W1 (Option C White) ⭐</div>
      <div class="icon-img-wrap">
        <img src="${w1B64}" />
      </div>
      <div class="card-title">Pure White + Option C</div>
      <div class="card-desc">
        Pure white canvas with <strong>Smart EXPENSE</strong>, vibrant emerald-to-cyan curved swoosh, terminal beacon dot, and mint TRACKER. No dark box!
      </div>
    </div>

    <!-- OPTION W2 -->
    <div class="card">
      <div class="badge badge-alt">Option W2 (Framed White)</div>
      <div class="icon-img-wrap">
        <img src="${w2B64}" />
      </div>
      <div class="card-title">Framed White Squircle</div>
      <div class="card-desc">
        Pure white background enclosed by a delicate emerald/cyan gradient perimeter squircle frame around the typography and swoosh.
      </div>
    </div>

    <!-- OPTION W3 -->
    <div class="card">
      <div class="badge badge-alt">Option W3 (Smart Focus)</div>
      <div class="icon-img-wrap">
        <img src="${w3B64}" />
      </div>
      <div class="card-title">Prominent "Smart"</div>
      <div class="card-desc">
        Pure white background highlighting bold <strong>'Smart'</strong> directly hugged by the dynamic curved growth swoosh and glowing beacon.
      </div>
    </div>

    <!-- OPTION W4 -->
    <div class="card">
      <div class="badge badge-alt">Option W4 (Groww / GPay Wave)</div>
      <div class="icon-img-wrap">
        <img src="${w4B64}" />
      </div>
      <div class="card-title">Fluid Wave on White</div>
      <div class="card-desc">
        Pure white base with floating 3D dual-color cash & UPI growth waves, glowing apex dot, and Smart Expense branding.
      </div>
    </div>
  </div>

  <div class="preview-section">
    <div class="preview-title">Real Phone Home Screen Preview (68×68px)</div>
    <div class="homescreen-row">
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${w1B64}"/></div>
        <div class="homescreen-label">Option W1</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${w2B64}"/></div>
        <div class="homescreen-label">Option W2</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${w3B64}"/></div>
        <div class="homescreen-label">Option W3</div>
      </div>
      <div class="homescreen-item">
        <div class="homescreen-icon"><img src="${w4B64}"/></div>
        <div class="homescreen-label">Option W4</div>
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

  const dest = path.join(outDir, 'white_logos_showcase.png');
  await page.screenshot({ path: dest });
  console.log('Saved showcase to', dest);

  await browser.close();
}

run().catch(console.error);
