import puppeteer from 'puppeteer-core';

const base = 'http://localhost:3000';
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text());
});

await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${base}/login`, { waitUntil: 'networkidle2' });
await page.type('input[name="username"]', 'admin');
await page.type('input[name="password"]', 'admin123');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});

const results = {};
for (const route of ['/', '/pos', '/products', '/dashboard', '/order', '/signup', '/onboarding']) {
  const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle2' });
  results[route] = response?.status();
}

await page.goto(`${base}/pos`, { waitUntil: 'networkidle2' });
const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme ?? 'unset');
await page.click('button[aria-label="Toggle dark mode"]');
await new Promise((resolve) => setTimeout(resolve, 400));
const themeAfter = await page.evaluate(() => document.documentElement.dataset.theme ?? 'unset');
results.themeChanged = themeBefore !== themeAfter;
results.sizes = await page.evaluate(() => document.body.innerText.includes('Tall'));
results.plantMilk = await page.evaluate(() => document.body.innerText.includes('Plant milk'));

await page.goto(`${base}/products`, { waitUntil: 'networkidle2' });
await new Promise((resolve) => setTimeout(resolve, 700));
results.stockHistory = await page.evaluate(() =>
  document.body.innerText.toLowerCase().includes('stock history'),
);

await page.goto(`${base}/dashboard`, { waitUntil: 'networkidle2' });
results.cashDrawer = await page.evaluate(() =>
  document.body.innerText.toLowerCase().includes('cash drawer'),
);
results.voidAction = await page.evaluate(() =>
  document.body.innerText.toLowerCase().includes('void'),
);

console.log(JSON.stringify({ results, errors }, null, 2));
await browser.close();
