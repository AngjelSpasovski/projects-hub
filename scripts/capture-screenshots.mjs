// Captures the README screenshots into docs/screenshots.
// Usage: npm run screenshots  (set CHROMIUM_PATH to use a specific browser binary)
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const port = 4302;
const baseUrl = `http://127.0.0.1:${port}`;
const outputDir = join(process.cwd(), 'docs', 'screenshots');

const shots = [
  { name: 'intro', route: '/welcome', theme: 'light', viewport: { width: 1440, height: 900 } },
  { name: 'dashboard-light', route: '/admin/dashboard', theme: 'light', viewport: { width: 1440, height: 900 } },
  { name: 'dashboard-dark', route: '/admin/dashboard', theme: 'dark', viewport: { width: 1440, height: 900 } },
  { name: 'expense-tracker', route: '/admin/projects/expense-tracker', theme: 'dark', viewport: { width: 1440, height: 900 } },
  { name: 'project-planner', route: '/admin/projects/project-planner', theme: 'light', viewport: { width: 1440, height: 900 } },
  { name: 'mobile-dashboard', route: '/admin/dashboard', theme: 'light', viewport: { width: 390, height: 844 } }
];

function waitForServer(url, timeoutMs = 120_000) {
  const startedAt = Date.now();

  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        if ((await fetch(url)).ok) {
          resolve();
          return;
        }
      } catch {
        // Server is still starting.
      }

      if (Date.now() - startedAt > timeoutMs) {
        reject(new Error(`Timed out waiting for ${url}`));
        return;
      }

      setTimeout(check, 1000);
    };

    check();
  });
}

await mkdir(outputDir, { recursive: true });

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(npm, ['start', '--', '--host', '127.0.0.1', '--port', String(port)], {
  cwd: process.cwd(),
  shell: process.platform === 'win32',
  stdio: 'inherit',
  windowsHide: true
});

try {
  await waitForServer(baseUrl);

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

  for (const shot of shots) {
    const page = await browser.newPage({ viewport: shot.viewport, colorScheme: shot.theme, deviceScaleFactor: 1 });
    await page.addInitScript(() => localStorage.setItem('projects-hub-language', 'en'));
    await page.goto(`${baseUrl}${shot.route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(outputDir, `${shot.name}.png`), animations: 'disabled' });
    await page.close();
  }

  await browser.close();
} finally {
  server.kill();
}
