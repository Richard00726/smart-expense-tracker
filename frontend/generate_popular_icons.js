import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:/Users/infan/.gemini/antigravity/brain/8b9e430b-6ed2-4f13-bc04-6ff0d4d51030';

const iconsHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    margin: 0;
    padding: 0;
    background: transparent;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  .icon-canvas {
    width: 512px;
    height: 512px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 115px;
  }

  /* ICON 1: Groww-style Fluid Overlapping Dual-Arc */
  #icon-groww {
    background: linear-gradient(145deg, #060911 0%, #0c1424 55%, #050810 100%);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  }

  /* ICON 2: GPay-style Interlocking Dual-Loop (Cash + UPI) */
  #icon-gpay {
    background: #090e17;
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  }

  /* ICON 3: Minimalist Bold Silhouette S-Wave */
  #icon-silhouette {
    background: linear-gradient(135deg, #0b111e 0%, #060910 100%);
    box-shadow: inset 0 0 0 2px rgba(0, 229, 255, 0.2);
  }

  /* ICON 4: Ultra-Clean Vibrant White Base with Glowing Emerald/Cyan Emblem */
  #icon-clean-light {
    background: #0e1726;
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.08);
  }
</style>
</head>
<body>

  <!-- ICON 1: GROWW STYLE - Overlapping Fluid Dual Growth Shapes -->
  <div id="icon-groww" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <!-- Cyan Wave Gradient -->
        <linearGradient id="cyanGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe"/>
          <stop offset="100%" stop-color="#4facfe"/>
        </linearGradient>
        <!-- Emerald Wave Gradient -->
        <linearGradient id="emeraldGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b894"/>
        </linearGradient>
        <filter id="glow1" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>

      <!-- Bottom Emerald Arc (Cash Flow) -->
      <path d="M 24 72 C 24 50, 44 42, 64 54 C 84 66, 96 52, 96 38 C 96 66, 74 94, 46 94 C 32 94, 24 84, 24 72 Z"
            fill="url(#emeraldGrad1)" />

      <!-- Top Cyan Surging Wave (Digital/UPI Flow) -->
      <path d="M 96 48 C 96 70, 76 78, 56 66 C 36 54, 24 68, 24 82 C 24 54, 46 26, 74 26 C 88 26, 96 36, 96 48 Z"
            fill="url(#cyanGrad1)" opacity="0.9" />

      <!-- Glowing Terminal Wealth Star/Dot -->
      <circle cx="84" cy="34" r="7.5" fill="#ffffff" filter="url(#glow1)" />
      <circle cx="84" cy="34" r="4.5" fill="#00f2fe" />
    </svg>
  </div>

  <!-- ICON 2: GPAY STYLE - Interlocking Dual Ribbon (Cash & UPI Unified) -->
  <div id="icon-gpay" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="gpayCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="gpayEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
      </defs>

      <!-- Ambient back glow -->
      <circle cx="60" cy="60" r="40" fill="#0284c7" opacity="0.12"/>

      <!-- Loop 1: Left Cash Loop (Emerald) -->
      <path d="M 48 38 C 34 38, 26 48, 26 60 C 26 72, 34 82, 48 82 C 60 82, 68 72, 74 62"
            stroke="url(#gpayEmerald)" stroke-width="12" stroke-linecap="round"/>

      <!-- Loop 2: Right Digital/UPI Loop (Cyan) -->
      <path d="M 72 82 C 86 82, 94 72, 94 60 C 94 48, 86 38, 72 38 C 60 38, 52 48, 46 58"
            stroke="url(#gpayCyan)" stroke-width="12" stroke-linecap="round"/>

      <!-- Central Spark / Balance Node -->
      <circle cx="60" cy="60" r="5" fill="#ffffff"/>
    </svg>
  </div>

  <!-- ICON 3: SNAPCHAT / SPOTIFY STYLE - Iconic Bold High-Impact Silhouette -->
  <div id="icon-silhouette" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="neonGlowGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="50%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
        <filter id="neonBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1"/>
          <feMerge>
            <feMergeNode in="blur1"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Background Soft Aura -->
      <circle cx="60" cy="60" r="46" fill="#00e5ff" opacity="0.08"/>

      <!-- Bold Geometric S-Ribbon -->
      <path d="M 78 36 C 50 34, 34 46, 36 60 C 38 72, 54 70, 68 76 C 82 82, 80 94, 52 92"
            stroke="url(#neonGlowGrad)" stroke-width="14" stroke-linecap="round"/>

      <!-- Signature Floating Growth Dot -->
      <circle cx="86" cy="32" r="9" fill="#00e5ff" filter="url(#neonBlur)"/>
      <circle cx="86" cy="32" r="5" fill="#ffffff"/>
    </svg>
  </div>

  <!-- ICON 4: CRED STYLE - Futuristic Minimalist FinTech Monogram -->
  <div id="icon-clean-light" class="icon-canvas">
    <svg width="400" height="400" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="credGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
      </defs>

      <!-- Outer Squircle Ring -->
      <rect x="22" y="22" width="76" height="76" rx="26" stroke="rgba(255,255,255,0.14)" stroke-width="3" fill="#0b111e"/>

      <!-- Sharp Modern Stylized 'S' -->
      <path d="M 74 42 L 50 42 C 44 42 40 45 40 50 C 40 55 44 57 50 59 L 66 61 C 74 63 78 66 78 72 C 78 77 74 80 66 80 L 42 80"
            stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Intersecting Upward Dynamic Growth Beam -->
      <path d="M 26 78 C 42 84, 68 78, 88 46"
            stroke="url(#credGrad)" stroke-width="5.5" stroke-linecap="round"/>

      <circle cx="90" cy="43" r="6" fill="#00e5ff"/>
      <circle cx="90" cy="43" r="2.5" fill="#ffffff"/>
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
  await page.setContent(iconsHtml);

  const targets = [
    { id: '#icon-groww', file: 'icon_style_groww.png' },
    { id: '#icon-gpay', file: 'icon_style_gpay.png' },
    { id: '#icon-silhouette', file: 'icon_style_silhouette.png' },
    { id: '#icon-clean-light', file: 'icon_style_cred.png' }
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
