import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const resDir = path.resolve('android/app/src/main/res');

// HTML template for Option W2 (Framed Pure White Squircle)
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
        <linearGradient id="swooshGradW2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>

        <!-- Delicate Border Gradient -->
        <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>

        <filter id="shadowW2" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="3.5" flood-color="rgba(0, 180, 216, 0.2)"/>
        </filter>

        <filter id="dotGlowW2" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      ${type === 'round' ? `
        <!-- Circular White Base with delicate emerald/cyan perimeter ring -->
        <circle cx="80" cy="80" r="74" fill="#ffffff" stroke="url(#borderGrad)" stroke-width="2.5"/>
      ` : `
        <!-- Option W2 Signature Squircle Perimeter Frame -->
        <rect x="18" y="18" width="124" height="124" rx="34" fill="#ffffff" stroke="url(#borderGrad)" stroke-width="2.5"/>
      `}

      <!-- 'Smart' Typography -->
      <text x="80" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#090e17" letter-spacing="-0.3" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

      <!-- 'EXPENSE' Typography -->
      <text x="80" y="78" text-anchor="middle" font-size="16" font-weight="800" fill="#334155" letter-spacing="2.2">EXPENSE</text>

      <!-- Signature Curved Swoosh in Vibrant Emerald-to-Cyan -->
      <path d="M 28 94 C 58 108, 102 108, 130 84" stroke="url(#swooshGradW2)" stroke-width="6.6" stroke-linecap="round" filter="url(#shadowW2)"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="132" cy="82" r="6.6" fill="#00b4d8" filter="url(#dotGlowW2)"/>
      <circle cx="132" cy="82" r="3.2" fill="#ffffff"/>

      <!-- TRACKER in vibrant mint green -->
      <text x="80" y="126" text-anchor="middle" font-size="13" font-weight="800" fill="#00d084" letter-spacing="5">TRACKER</text>
    </svg>
  </div>
</body>
</html>
`;

// HTML for a seamless 1x1 or blank dark #0b0f19 splash replacement
const getDarkSplashHtml = () => `
<!DOCTYPE html>
<html>
<head><style>body { margin:0; background:#0b0f19; width:100vw; height:100vh; }</style></head>
<body></body>
</html>
`;

async function main() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  // 1. GENERATE ALL OPTION W2 LAUNCHER ICONS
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

    // ic_launcher.png (Framed white squircle)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('squircle'));
      const dest = path.join(dir, 'ic_launcher.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // ic_launcher_round.png (Framed white circle)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('round'));
      const dest = path.join(dir, 'ic_launcher_round.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // ic_launcher_foreground.png (Adaptive transparent)
    {
      const page = await browser.newPage({ viewport: { width: d.foreground, height: d.foreground } });
      await page.setContent(getHtml('foreground'));
      const dest = path.join(dir, 'ic_launcher_foreground.png');
      await page.screenshot({ path: dest, omitBackground: true });
      await page.close();
      console.log(`Saved ${dest} (${d.foreground}x${d.foreground})`);
    }
  }

  // Save master 512x512 app-icon.png
  {
    const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
    await page.setContent(getHtml('squircle'));
    await page.screenshot({ path: path.resolve('public/app-icon.png') });
    console.log('Saved public/app-icon.png (512x512)');
    await page.close();
  }

  // 2. REPLACE ALL STATIC SPLASH.PNG FILES WITH CLEAN SEAMLESS #0B0F19 DARK CANVAS
  // This ensures the static graphic in the user screenshot never appears!
  const splashDirs = [
    'drawable',
    'drawable-land-hdpi',
    'drawable-land-mdpi',
    'drawable-land-xhdpi',
    'drawable-land-xxhdpi',
    'drawable-land-xxxhdpi',
    'drawable-port-hdpi',
    'drawable-port-mdpi',
    'drawable-port-xhdpi',
    'drawable-port-xxhdpi',
    'drawable-port-xxxhdpi'
  ];

  const splashPage = await browser.newPage({ viewport: { width: 100, height: 100 } });
  await splashPage.setContent(getDarkSplashHtml());
  for (const sDir of splashDirs) {
    const fullDir = path.join(resDir, sDir);
    if (!fs.existsSync(fullDir)) fs.mkdirSync(fullDir, { recursive: true });
    const targetFile = path.join(fullDir, 'splash.png');
    await splashPage.screenshot({ path: targetFile });
    console.log(`Replaced ${targetFile} with seamless dark canvas`);
  }
  await splashPage.close();

  await browser.close();
  console.log('All Option W2 assets and seamless splash background applied successfully!');
}

main().catch(console.error);
