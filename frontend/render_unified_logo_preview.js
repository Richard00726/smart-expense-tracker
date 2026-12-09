import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

function getSvgContent(scale = 1.0) {
  // scale 1.0 is compact, 1.15 is bolder/larger
  const fontSize = 14.2 * scale;
  const trackerSize = 6.8 * scale;
  const swooshWidth = 3.5 * scale;
  const dotR = 3.3 * scale;
  
  // Text baseline y
  const textY = 80 - (9 * scale);
  const swooshStart = 80 + (2 * scale);
  const swooshDip = 80 + (11 * scale);
  const swooshEnd = 80 - (1 * scale);
  const dotY = swooshEnd - (1 * scale);
  const trackerY = 80 + (17 * scale);
  
  const halfSpan = 43 * scale;
  const x1 = 80 - halfSpan;
  const x2 = 80 + halfSpan;
  const cx1 = 80 - (20 * scale);
  const cx2 = 80 + (20 * scale);
  const dotX = x2 + (1.5 * scale);
  const trackerLetterSpacing = 3.4 * scale;

  return `
    <defs>
      <linearGradient id="brandGrad_${scale}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#00c853" />
        <stop offset="100%" stop-color="#00c4cc" />
      </linearGradient>
      <filter id="dotGlow_${scale}" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Main Title: Smart Expense on single line -->
    <text x="80" y="${textY}" 
          text-anchor="middle" 
          font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', Roboto, sans-serif" 
          font-size="${fontSize.toFixed(1)}" 
          font-weight="800" 
          letter-spacing="-0.35" 
          fill="#0f172a">Smart Expense</text>

    <!-- Graceful Signature Curved Swoosh -->
    <path d="M ${x1.toFixed(1)} ${swooshStart.toFixed(1)} C ${cx1.toFixed(1)} ${swooshDip.toFixed(1)}, ${cx2.toFixed(1)} ${swooshDip.toFixed(1)}, ${x2.toFixed(1)} ${swooshEnd.toFixed(1)}" 
          stroke="url(#brandGrad_${scale})" 
          stroke-width="${swooshWidth.toFixed(1)}" 
          stroke-linecap="round" />

    <!-- Terminal Glowing Beacon Dot -->
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${dotR.toFixed(1)}" fill="#00c4cc" filter="url(#dotGlow_${scale})" />
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${(dotR * 0.45).toFixed(1)}" fill="#ffffff" />

    <!-- Spaced Tracker Subtitle -->
    <text x="80" y="${trackerY.toFixed(1)}" 
          text-anchor="middle" 
          font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', Roboto, sans-serif" 
          font-size="${trackerSize.toFixed(1)}" 
          font-weight="700" 
          letter-spacing="${trackerLetterSpacing.toFixed(1)}" 
          fill="#64748b">TRACKER</text>
  `;
}

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0f172a;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 30px 20px;
  }
  h1 { font-size: 22px; font-weight: 800; margin-bottom: 6px; }
  p.subtitle { font-size: 13px; color: #94a3b8; margin-bottom: 24px; text-align: center; }
  .section { margin-bottom: 24px; width: 100%; max-width: 820px; }
  .section-title { font-size: 14px; font-weight: 700; color: #38bdf8; margin-bottom: 12px; }
  .grid {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    justify-content: center;
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .card-label { font-size: 11px; font-weight: 600; color: #cbd5e1; text-align: center; }
  .preview-box {
    width: 110px;
    height: 110px;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 20px rgba(0,0,0,0.35);
    position: relative;
    overflow: hidden;
  }
  .circle { border-radius: 50%; }
  .squircle { border-radius: 28%; }
  .rounded { border-radius: 18px; }
  .full { border-radius: 12px; }
  .safe-ring {
    position: absolute;
    inset: 12px;
    border: 1px dashed rgba(0, 200, 83, 0.4);
    border-radius: 50%;
    pointer-events: none;
  }
</style>
</head>
<body>
  <h1>Unified Mobile Logo — Outer Icon Matching In-App Branding</h1>
  <p class="subtitle">1:1 match with your login screen header & mobile top bar</p>

  <!-- Size 1: Balanced (scale 1.05) -->
  <div class="section">
    <div class="section-title">✨ Recommended: Perfectly Balanced (Fits All Phone Masks with 100% Zero Crop)</div>
    <div class="grid">
      <div class="card">
        <div class="preview-box full"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.05)}</svg></div>
        <span class="card-label">App Store / Web</span>
      </div>
      <div class="card">
        <div class="preview-box circle">
          <svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.05)}</svg>
          <div class="safe-ring"></div>
        </div>
        <span class="card-label">Pixel (Circle Mask)</span>
      </div>
      <div class="card">
        <div class="preview-box squircle"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.05)}</svg></div>
        <span class="card-label">Samsung One UI</span>
      </div>
      <div class="card">
        <div class="preview-box rounded"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.05)}</svg></div>
        <span class="card-label">Xiaomi / OnePlus</span>
      </div>
    </div>
  </div>

  <!-- Size 2: Prominent (scale 1.15) -->
  <div class="section">
    <div class="section-title">🔍 Maximum Size (Larger typography, still within safe zone)</div>
    <div class="grid">
      <div class="card">
        <div class="preview-box full"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.15)}</svg></div>
        <span class="card-label">App Store / Web</span>
      </div>
      <div class="card">
        <div class="preview-box circle">
          <svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.15)}</svg>
          <div class="safe-ring"></div>
        </div>
        <span class="card-label">Pixel (Circle Mask)</span>
      </div>
      <div class="card">
        <div class="preview-box squircle"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.15)}</svg></div>
        <span class="card-label">Samsung One UI</span>
      </div>
      <div class="card">
        <div class="preview-box rounded"><svg viewBox="0 0 160 160" width="100%" height="100%">${getSvgContent(1.15)}</svg></div>
        <span class="card-label">Xiaomi / OnePlus</span>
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

  const page = await browser.newPage({ viewport: { width: 840, height: 480 } });
  await page.setContent(html);

  const previewPath = path.join(artifactDir, 'unified_mobile_logo_comparison.png');
  await page.screenshot({ path: previewPath });
  console.log('Saved comparison:', previewPath);

  await browser.close();
}

run().catch(console.error);
