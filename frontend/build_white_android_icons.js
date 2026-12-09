import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const resDir = path.resolve('android/app/src/main/res');

// HTML template with vector SVG artwork for Option W1 (Pure White Background)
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
        <linearGradient id="swooshGradW1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00c853"/>
          <stop offset="100%" stop-color="#0091ea"/>
        </linearGradient>

        <filter id="shadowW1" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="rgba(0, 145, 234, 0.22)"/>
        </filter>

        <filter id="dotGlowW1" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      ${type === 'round' ? `
        <!-- Circular White Base with subtle perimeter shadow -->
        <circle cx="80" cy="80" r="76" fill="#ffffff" stroke="rgba(0,0,0,0.06)" stroke-width="1.5"/>
      ` : ''}

      <!-- 'Smart' in bold deep obsidian/navy -->
      <text x="80" y="60" text-anchor="middle" font-size="22" font-weight="900" fill="#0f172a" letter-spacing="-0.5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

      <!-- 'EXPENSE' in clean modern slate -->
      <text x="80" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#475569" letter-spacing="2.2">EXPENSE</text>

      <!-- Signature Curved Swoosh in Vibrant Emerald-to-Cyan -->
      <path d="M 28 97 C 60 112, 106 112, 134 87" stroke="url(#swooshGradW1)" stroke-width="6.8" stroke-linecap="round" filter="url(#shadowW1)"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="136" cy="85" r="6.8" fill="#0091ea" filter="url(#dotGlowW1)"/>
      <circle cx="136" cy="85" r="3.4" fill="#ffffff"/>

      <!-- TRACKER in vibrant mint green -->
      <text x="80" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#00b894" letter-spacing="5.5">TRACKER</text>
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

    // 1. Standard ic_launcher.png (Pure white background)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('standard'));
      const dest = path.join(dir, 'ic_launcher.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // 2. Round ic_launcher_round.png (Circular pure white)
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
    await page.setContent(getHtml('standard'));
    await page.screenshot({ path: path.resolve('public/app-icon.png') });
    console.log('Saved public/app-icon.png (512x512)');
    await page.close();
  }

  await browser.close();
  console.log('All Option W1 Android Launcher Icons generated successfully!');
}

main().catch(console.error);
