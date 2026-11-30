import puppeteer from 'puppeteer-core';

const out = '/private/var/folders/v3/5_4msm1x4z56qshhvhj0x01h0000gn/T/opencode/basesales-shots';
const base = 'http://localhost:3000';
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${base}/login`, { waitUntil: 'networkidle2' });
await page.type('input[name="username"]', 'admin');
await page.type('input[name="password"]', 'admin123');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});

await page.goto(`${base}/order`, { waitUntil: 'networkidle2' });
await page.screenshot({ path: `${out}/order-desktop.png`, fullPage: true });

await page.goto(`${base}/pos`, { waitUntil: 'networkidle2' });
await page.click('button[aria-label="Toggle dark mode"]');
await new Promise((resolve) => setTimeout(resolve, 700));
await page.screenshot({ path: `${out}/pos-dark.png`, fullPage: true });

await page.goto(`${base}/dashboard`, { waitUntil: 'networkidle2' });
await page.screenshot({ path: `${out}/dashboard-dark.png`, fullPage: true });

await page.goto(`${base}/products`, { waitUntil: 'networkidle2' });
await new Promise((resolve) => setTimeout(resolve, 700));
await page.screenshot({ path: `${out}/products-dark.png`, fullPage: true });

console.log(JSON.stringify({ out }));
await browser.close();
