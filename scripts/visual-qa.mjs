import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const out = '/private/var/folders/v3/5_4msm1x4z56qshhvhj0x01h0000gn/T/opencode/basesales-shots';
fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const page = await browser.newPage();
const base = 'http://localhost:3000';
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text());
});

async function shot(name, fullPage = false) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage });
  console.log(`shot ${name}`);
}

async function clickByText(text) {
  await page.evaluate((value) => {
    const el = [...document.querySelectorAll('button, a')].find((node) =>
      node.textContent?.trim().includes(value),
    );
    if (!el) throw new Error(`No clickable element with text: ${value}`);
    el.click();
  }, text);
}

await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(`${base}/login`, { waitUntil: 'networkidle2' });
await shot('login-desktop');

await page.goto(`${base}/signup`, { waitUntil: 'networkidle2' });
await shot('signup-desktop');

await page.goto(`${base}/onboarding`, { waitUntil: 'networkidle2' });
await shot('onboarding-1');
await clickByText('Next');
await new Promise((resolve) => setTimeout(resolve, 900));
await shot('onboarding-2');

await page.goto(`${base}/login`, { waitUntil: 'networkidle2' });
await page.type('input[name="username"]', 'admin.qa@basesales.test');
await page.type('input[name="password"]', 'admin12345');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});

await page.goto(`${base}/pos`, { waitUntil: 'networkidle2' });
await shot('pos-desktop', true);

await clickByText('Coffee');
await new Promise((resolve) => setTimeout(resolve, 500));
await shot('pos-category-coffee');

await page.evaluate(() => {
  const el = document.querySelector('[aria-label^="Add "]');
  if (!el) throw new Error('No add button');
  el.click();
});
await new Promise((resolve) => setTimeout(resolve, 400));
await clickByText('Cash');
await shot('pos-cart-filled');

await clickByText('Finalizar Venda');
await new Promise((resolve) => setTimeout(resolve, 1200));
await shot('pos-after-checkout');

for (const route of ['products', 'dashboard', 'tables', 'delivery', 'history', 'settings']) {
  const response = await page.goto(`${base}/${route}`, { waitUntil: 'networkidle2' });
  console.log(`${route} -> ${response?.status()}`);
  await shot(`${route}-desktop`, true);
}

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
for (const route of ['pos', 'products', 'dashboard']) {
  await page.goto(`${base}/${route}`, { waitUntil: 'networkidle2' });
  await shot(`${route}-mobile`, true);
}

console.log(JSON.stringify({ out, errors }, null, 2));
await browser.close();
