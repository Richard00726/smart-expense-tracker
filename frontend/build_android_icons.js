import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const resDir = path.resolve('android/app/src/main/res');

// HTML template with vector SVG artwork for Option C
const getHtml = (type) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${type === 'foreground' ? 'transparent' : '#ffffff'};
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }
  .canvas {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
</head>
<body>
  <div class="canvas">
    <svg width="100%" height="100%" viewBox="0 0 160 160" fill="none">
      <defs>
        <!-- Swoosh Gradient: Emerald to Cyan -->
        <linearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>

        <!-- Inner Dark Card Gradient -->
        <radialGradient id="innerDarkGrad" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#15243b"/>
          <stop offset="60%" stop-color="#0b111e"/>
          <stop offset="100%" stop-color="#05080f"/>
        </radialGradient>

        <!-- Floating Shadow under Dark Card -->
        <filter id="cardShadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="rgba(11, 17, 30, 0.35)"/>
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0, 229, 255, 0.12)"/>
        </filter>

        <!-- Glowing Terminal Dot Filter -->
        <filter id="dotGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      ${type === 'round' ? `
        <!-- Circular Dark Card for Round Icons -->
        <circle cx="80" cy="80" r="58" fill="url(#innerDarkGrad)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.8" filter="url(#cardShadow)"/>
        <circle cx="80" cy="80" r="57" fill="none" stroke="rgba(0, 208, 132, 0.2)" stroke-width="1"/>
      ` : `
        <!-- Squircle Dark Card (Safe zone centered) -->
        <rect x="24" y="24" width="112" height="112" rx="30" 
              fill="url(#innerDarkGrad)" 
              stroke="rgba(255, 255, 255, 0.12)" 
              stroke-width="1.5" 
              filter="url(#cardShadow)"/>
        <rect x="25" y="25" width="110" height="110" rx="29" 
              fill="none" 
              stroke="rgba(0, 229, 255, 0.12)" 
              stroke-width="1"/>
      `}

      <!-- 'Smart' Typography -->
      <text x="80" y="60" text-anchor="middle" font-size="16.5" font-weight="800" fill="#ffffff" letter-spacing="0.5">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="80" y="76" text-anchor="middle" font-size="12.5" font-weight="700" fill="#94a3b8" letter-spacing="1.2">EXPENSE</text>

      <!-- Signature Curved Swoosh (Emerald to Cyan) -->
      <path d="M 37 89 C 62 99, 97 99, 120 81" stroke="url(#swooshGrad)" stroke-width="5" stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="122" cy="79" r="5.2" fill="#00e5ff" filter="url(#dotGlow)"/>
      <circle cx="122" cy="79" r="2.6" fill="#ffffff"/>

      <!-- Subtitle: TRACKER in vibrant mint green -->
      <text x="80" y="115" text-anchor="middle" font-size="10" font-weight="800" fill="#00d084" letter-spacing="4">TRACKER</text>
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

  const densities = [
    { name: 'mipmap-mdpi', launcher: 48, foreground: 108 },
    { name: 'mipmap-hdpi', launcher: 72, foreground: 162 },
    { name: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
    { name: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
    { name: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 }
  ];

  for (const d of densities) {
    const dir = path.join(resDir, d.name);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // 1. Standard ic_launcher.png (Squircle on pure white)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('squircle'));
      const dest = path.join(dir, 'ic_launcher.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // 2. Round ic_launcher_round.png (Circle on pure white)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('round'));
      const dest = path.join(dir, 'ic_launcher_round.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // 3. Adaptive ic_launcher_foreground.png (Transparent background)
    {
      const page = await browser.newPage({ viewport: { width: d.foreground, height: d.foreground } });
      await page.setContent(getHtml('foreground'));
      const dest = path.join(dir, 'ic_launcher_foreground.png');
      await page.screenshot({ path: dest, omitBackground: true });
      await page.close();
      console.log(`Saved ${dest} (${d.foreground}x${d.foreground})`);
    }
  }

  // Also save a 512x512 master app icon in public/ and dist/
  {
    const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
    await page.setContent(getHtml('squircle'));
    await page.screenshot({ path: path.resolve('public/app-icon.png') });
    console.log('Saved public/app-icon.png (512x512)');
    await page.close();
  }

  await browser.close();
  console.log('All Android Launcher Icons generated successfully!');
}

main().catch(console.error);
