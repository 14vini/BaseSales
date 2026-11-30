import puppeteer from 'puppeteer-core';

const out = '/private/var/folders/v3/5_4msm1x4z56qshhvhj0x01h0000gn/T/opencode/basesales-shots';
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
const base = 'http://localhost:3000';
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));

await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${base}/login`, { waitUntil: 'networkidle2' });
await page.type('input[name="username"]', 'admin');
await page.type('input[name="password"]', 'admin123');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});

await page.goto(`${base}/pos`, { waitUntil: 'networkidle2' });
await page.keyboard.press('Slash');
const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
await page.keyboard.type('Espresso', { delay: 20 });
await page.keyboard.press('Enter');
await new Promise((resolve) => setTimeout(resolve, 500));
const cartAfterScan = await page.evaluate(() => document.body.innerText.includes('Espresso'));
await page.keyboard.press('Digit2');
const paymentAfterShortcut = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('button')];
  const credit = buttons.find((b) => b.textContent?.trim() === 'Credit card');
  return credit?.getAttribute('aria-pressed');
});
await page.screenshot({ path: `${out}/wave1-scanner.png` });

await page.evaluate(() => {
  const el = [...document.querySelectorAll('button')].find((b) =>
    b.textContent?.includes('Finalizar Venda'),
  );
  el?.click();
});
await new Promise((resolve) => setTimeout(resolve, 1500));
const printButton = await page.evaluate(() =>
  [...document.querySelectorAll('button')].some((b) => b.textContent?.includes('Print receipt')),
);
await page.screenshot({ path: `${out}/wave1-receipt.png` });

await page.goto(`${base}/dashboard`, { waitUntil: 'networkidle2' });
const goal = await page.evaluate(() => document.body.innerText.includes('Daily goal'));
const exportButton = await page.evaluate(() =>
  [...document.querySelectorAll('button')].some((b) => b.textContent?.includes('Export CSV')),
);

console.log(JSON.stringify({ focused, cartAfterScan, paymentAfterShortcut, printButton, goal, exportButton, errors }, null, 2));
await browser.close();
