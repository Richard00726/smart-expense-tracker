import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const resDir = path.resolve('android/app/src/main/res');

function getHtml(type) {
  const scale = 1.15; // Maximum legibility, 100% inside adaptive safe zone
  const fontSize = (14.2 * scale).toFixed(1);
  const trackerSize = (6.8 * scale).toFixed(1);
  const swooshWidth = (3.5 * scale).toFixed(1);
  const dotR = (3.3 * scale).toFixed(1);
  
  const textY = (80 - (9 * scale)).toFixed(1);
  const swooshStart = (80 + (2 * scale)).toFixed(1);
  const swooshDip = (80 + (11 * scale)).toFixed(1);
  const swooshEnd = (80 - (1 * scale)).toFixed(1);
  const dotY = (parseFloat(swooshEnd) - (1 * scale)).toFixed(1);
  const trackerY = (80 + (17 * scale)).toFixed(1);
  
  const halfSpan = 43 * scale;
  const x1 = (80 - halfSpan).toFixed(1);
  const x2 = (80 + halfSpan).toFixed(1);
  const cx1 = (80 - (20 * scale)).toFixed(1);
  const cx2 = (80 + (20 * scale)).toFixed(1);
  const dotX = (parseFloat(x2) + (1.5 * scale)).toFixed(1);
  const trackerLetterSpacing = (3.4 * scale).toFixed(1);

  return `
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
    font-family: -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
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
        <!-- Emerald to Cyan Swoosh Gradient matching in-app branding -->
        <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00c853"/>
          <stop offset="100%" stop-color="#00c4cc"/>
        </linearGradient>

        <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      ${type === 'round' ? `
        <!-- Circular White Base with subtle perimeter outline -->
        <circle cx="80" cy="80" r="76" fill="#ffffff" stroke="rgba(0,0,0,0.06)" stroke-width="1.5"/>
      ` : ''}

      <!-- Main Title: Smart Expense on single line -->
      <text x="80" y="${textY}" 
            text-anchor="middle" 
            font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', Roboto, sans-serif" 
            font-size="${fontSize}" 
            font-weight="800" 
            letter-spacing="-0.35" 
            fill="#0f172a">Smart Expense</text>

      <!-- Graceful Curved Swoosh in Vibrant Emerald-to-Cyan -->
      <path d="M ${x1} ${swooshStart} C ${cx1} ${swooshDip}, ${cx2} ${swooshDip}, ${x2} ${swooshEnd}" 
            stroke="url(#brandGrad)" 
            stroke-width="${swooshWidth}" 
            stroke-linecap="round"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="${dotX}" cy="${dotY}" r="${dotR}" fill="#00c4cc" filter="url(#dotGlow)"/>
      <circle cx="${dotX}" cy="${dotY}" r="${(dotR * 0.45).toFixed(1)}" fill="#ffffff"/>

      <!-- Spaced TRACKER Subtitle in Slate -->
      <text x="80" y="${trackerY}" 
            text-anchor="middle" 
            font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Segoe UI', Roboto, sans-serif" 
            font-size="${trackerSize}" 
            font-weight="700" 
            letter-spacing="${trackerLetterSpacing}" 
            fill="#64748b">TRACKER</text>
    </svg>
  </div>
</body>
</html>
`;
}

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

    // ic_launcher.png (Frameless pure white)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('standard'));
      const dest = path.join(dir, 'ic_launcher.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // ic_launcher_round.png (Circular pure white)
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
    await page.setContent(getHtml('standard'));
    await page.screenshot({ path: path.resolve('public/app-icon.png') });
    console.log('Saved public/app-icon.png (512x512)');
    await page.close();
  }

  await browser.close();
  console.log('All Unified Android Launcher Icons generated successfully!');
}

main().catch(console.error);
