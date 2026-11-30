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
await page.evaluate(() => {
  if (document.documentElement.dataset.theme === 'dark') document.documentElement.dataset.theme = 'light';
  localStorage.setItem('basesales-theme', 'light');
});
await page.reload({ waitUntil: 'networkidle2' });
await page.type('input[name="username"]', 'admin.qa@basesales.test');
await page.type('input[name="password"]', 'admin12345');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
await page.goto(`${base}/pos`, { waitUntil: 'networkidle2' });
await page.evaluate(() => document.querySelector('[aria-label^="Add "]')?.click());
await new Promise((resolve) => setTimeout(resolve, 300));
await page.evaluate(() => {
  [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Finalizar Venda'))?.click();
});
for (const [name, delay] of [['pay-300', 300], ['pay-700', 400], ['pay-1100', 400]]) {
  await new Promise((resolve) => setTimeout(resolve, delay));
  await page.screenshot({ path: `${out}/${name}.png`, clip: { x: 1050, y: 620, width: 360, height: 160 } });
}
const state = await page.evaluate(() => document.querySelector('.pay-button')?.getAttribute('data-state'));
console.log(JSON.stringify({ state, out }));
await browser.close();
