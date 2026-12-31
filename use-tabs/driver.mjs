const QUESTION = 'Which tacos are on the menu? Answer with a short list and change nothing.';
const log = (...parts) => console.error(new Date().toTimeString().slice(0, 8), ...parts);

export default async ({ page, say, hold }) => {
  page.setDefaultTimeout(8000);
  const wait = (ms) => page.waitForTimeout(ms);
  const visible = (selector) => page.locator(selector).locator('visible=true').first();
  const label = (name) => page.locator('.tab', { hasText: name }).first();
  const tab = async (name) => { await label(name).click({ position: { x: 24, y: 12 } }); await wait(450); };
  const active = (name) => page.locator('.tab.active', { hasText: name }).first().waitFor();
  const command = async (text, { delay = 35 } = {}) => {
    const input = visible('.command textarea');
    await input.click();
    if (text.length > 60) await input.fill(text); else await input.pressSequentially(text, { delay });
    await wait(400);
    await input.press('Enter');
  };
  const glide = async (locator, dx = 0, dy = 0) => {
    const box = await locator.boundingBox();
    await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps: 20 });
  };
  // Every open tab keeps its own Split button, so click the one on top at the far right.
  const split = async () => {
    const point = await page.evaluate(() => [...document.querySelectorAll('.tab-split')].map((button) => {
      const box = button.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      return { x, y, top: button.contains(document.elementFromPoint(x, y)) };
    }).filter((one) => one.top).sort((a, b) => b.x - a.x)[0]);
    if (!point) throw new Error('no Split button in view');
    await page.mouse.move(point.x, point.y, { steps: 20 });
    await page.mouse.click(point.x, point.y);
    await wait(700);
  };
  const agentFlag = async () => {
    const began = Date.now();
    while (!(await label('opencode').locator('.tab-badge').count())) {
      const text = await page.locator('.harness-body .xterm-rows').first().textContent().catch(() => '');
      if (/usage limit|limit reached|hit your limit/i.test(text ?? '')) throw new Error('OpenCode hit its usage limit');
      if (Date.now() - began > 120_000) throw new Error('OpenCode raised no flag within two minutes');
      await wait(300);
    }
  };
  // The notifications tab isn't part of the demo, and a burst of notifications docks it.
  let watching = true;
  const closer = (async () => {
    while (watching) {
      const close = page.locator('.tab', { hasText: 'notifications' }).locator('.tab-close');
      if (await close.count().catch(() => 0)) { log('closing notifications'); await close.first().click({ timeout: 1500 }).catch(() => {}); }
      await new Promise((resolve) => { setTimeout(resolve, 400); });
    }
  })();

  try {
    await say(1);
    await say(2);
    await command('shell --no-workspace');
    await active('bilal');
    await wait(1200);
    await command('npm run dev');
    await page.getByText('localhost:', { exact: false }).locator('visible=true').first().waitFor({ timeout: 20_000 });
    await wait(600);

    await tab('janus');
    await command('harness opencode --model opencode-go/deepseek-v4.1-flash --no-browser');
    await active('opencode');
    await say(3);
    const screen = (text) => page.locator('.harness-body .xterm-rows', { hasText: text }).locator('visible=true').first();
    await screen('Ask anything').waitFor({ timeout: 30_000 });
    await wait(600);
    await page.locator('.harness-body .xterm-screen').locator('visible=true').first().click();
    await page.keyboard.type(QUESTION, { delay: 15 });
    await screen('nothing.').waitFor();
    await wait(400);
    await page.keyboard.press('Enter');
    await label('opencode').locator('.dot.busy').waitFor({ timeout: 20_000 });
    await wait(500);

    // Each tab opens as its own phrase begins.
    await tab('janus');
    await command('open public/suplex.webp', { delay: 20 });
    await active('suplex');
    await say(4);
    await wait(900);
    await tab('janus');
    await command('edit src/tacos.ts', { delay: 20 });
    await active('tacos.ts');
    await wait(1000);
    await tab('janus');
    await command('open http://localhost:5173', { delay: 20 });
    await active('localhost');
    await wait(1200);

    await say(5);
    await glide(label('bilal'), 0, 26);
    await agentFlag();
    const flagged = Date.now();
    await say(6);
    await glide(label('opencode'), 0, 26);
    await hold(1);

    await tab('opencode');
    log('flag to click', (Date.now() - flagged) / 1000);
    await screen('Carnitas').waitFor();
    // The flag clears only after three seconds on the tab.
    await wait(1500);
    await say(7);
    await wait(2200);
    await tab('bilal');
    await hold(0.3);
    await tab('janus');
    await say(8);
    await command('shell notes --no-workspace');
    await active('notes');
    await wait(1200);
    await tab('opencode');
    await say(9);
    await wait(2500);
    await label('opencode').locator('span:not(.dot):not(.tab-badge)').first().dblclick();
    const rename = page.locator('.tab-rename-input');
    await rename.waitFor();
    await rename.fill('');
    await rename.pressSequentially('menu helper', { delay: 110 });
    await rename.press('Enter');
    await label('menu').waitFor();
    await hold(1);

    await tab('janus');
    await say(10);
    await glide(label('bilal'), 0, 30);
    await hold(0.3);
    await say(11);
    await command('shell styles in group site --no-workspace');
    await active('styles');
    await hold(0.3);
    await say(12);
    await command('open public/luchador.webp');
    await active('luchador');
    await hold(1);

    await tab('janus');
    await say(13);
    await command('tab group notes site');
    await wait(900);
    const from = await label('notes').boundingBox();
    const to = await label('styles').boundingBox();
    await page.mouse.move(from.x + 24, from.y + from.height / 2, { steps: 15 });
    await page.mouse.down();
    await page.mouse.move(to.x + 12, to.y + to.height / 2, { steps: 45 });
    await wait(500);
    await page.mouse.up();
    await hold(1);

    await tab('janus');
    await say(14);
    await wait(1450);
    await page.keyboard.press('Control+g');
    await page.locator('.tab-nav-picker').waitFor();
    await page.keyboard.type('opencode', { delay: 160 });
    await page.locator('.tab-nav-picker .picker-row.selected', { hasText: 'menu helper' }).waitFor();
    // Keep the match on screen while the voice explains the old name.
    await wait(3200);
    await page.keyboard.press('Enter');
    await active('menu');
    await hold(1);

    await say(15);
    await wait(600);
    await page.keyboard.press('Shift+ArrowLeft');
    await wait(1100);
    await page.keyboard.press('Shift+ArrowRight');
    await active('menu');
    await hold(1);

    await tab('localhost');
    await tab('menu');
    await say(16);
    await split();
    await hold(2);
    await say(17);
    await split();
    await hold(0.5);

    await tab('janus');
    await say(18);
    await wait(1500);
    await visible('[title="Open file navigator here"]').click();
    await wait(2300);
    await page.keyboard.press('Shift+ArrowRight');
    await wait(1100);
    await page.keyboard.press('Shift+ArrowRight');
    await hold(1);

    await tab('bilal');
    await say(19);
    await wait(1400);
    await label('bilal').locator('.tab-close').click();
    await hold(1);
    await say(20);
    await hold(2);
  } finally {
    watching = false;
    await closer;
  }
};
// Recorded from script.md sha256:34a717d2e9efdbe42fdc9de7bc4b83d0a695c3d926c351aae03000f999370468
