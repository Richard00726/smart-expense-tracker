import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const resDir = path.resolve('android/app/src/main/res');

// HTML template for Version S1 (Balanced Small Font Option W2)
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
        <linearGradient id="gS1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00d084"/>
          <stop offset="100%" stop-color="#00b4d8"/>
        </linearGradient>

        <!-- Delicate Border Gradient -->
        <linearGradient id="borderS1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 208, 132, 0.45)"/>
          <stop offset="100%" stop-color="rgba(0, 180, 216, 0.45)"/>
        </linearGradient>

        <filter id="shadowS1" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0, 180, 216, 0.18)"/>
        </filter>

        <filter id="dotGlowS1" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      ${type === 'round' ? `
        <!-- Circular White Base with safe-zone ring -->
        <circle cx="80" cy="80" r="58" fill="#ffffff" stroke="url(#borderS1)" stroke-width="2"/>
      ` : `
        <!-- Version S1 Balanced Safe-Zone Squircle Frame -->
        <rect x="28" y="28" width="104" height="104" rx="28" fill="#ffffff" stroke="url(#borderS1)" stroke-width="2"/>
      `}

      <!-- Refined Small 'Smart' Typography -->
      <text x="80" y="62" text-anchor="middle" font-size="15" font-weight="900" fill="#090e17" letter-spacing="-0.2" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">Smart</text>

      <!-- Refined Small 'EXPENSE' Typography -->
      <text x="80" y="77" text-anchor="middle" font-size="10.8" font-weight="800" fill="#475569" letter-spacing="1.5">EXPENSE</text>

      <!-- Graceful Curved Swoosh in Vibrant Emerald-to-Cyan -->
      <path d="M 38 90 C 58 100, 92 100, 114 82" stroke="url(#gS1)" stroke-width="4.6" stroke-linecap="round" filter="url(#shadowS1)"/>

      <!-- Glowing Terminal Dot -->
      <circle cx="116" cy="80.5" r="4.6" fill="#00b4d8" filter="url(#dotGlowS1)"/>
      <circle cx="116" cy="80.5" r="2.2" fill="#ffffff"/>

      <!-- Refined Small 'TRACKER' in vibrant mint green -->
      <text x="80" y="115" text-anchor="middle" font-size="8.8" font-weight="800" fill="#00d084" letter-spacing="3.2">TRACKER</text>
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

    // ic_launcher.png (Balanced S1 on white)
    {
      const page = await browser.newPage({ viewport: { width: d.launcher, height: d.launcher } });
      await page.setContent(getHtml('squircle'));
      const dest = path.join(dir, 'ic_launcher.png');
      await page.screenshot({ path: dest });
      await page.close();
      console.log(`Saved ${dest} (${d.launcher}x${d.launcher})`);
    }

    // ic_launcher_round.png (Circular S1 on white)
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

  await browser.close();
  console.log('All Version S1 Android Launcher Icons generated successfully!');
}

main().catch(console.error);
