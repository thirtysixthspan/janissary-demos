import { execFileSync } from 'node:child_process';

const REPOSITORY = 'thirtysixthspan/janissary-tacos';
const BRANCH = 'todays-special';
const ITEM = "* add a today's special section above the menu and include a special lucha libre wrestler themed taco. include an image of the taco and an image of a lucha libre animated wrestler character who looks excited to eat a taco and says he likes the taco in Spanish slang expression inside a speach bubble.";
const PROMPT = 'Execute ./ai/tasks/work-an-issue.md. The project has no copy, so use the one under the directory in the janissary environment variable. Use the todays-special branch wherever the task says master: switch to it before you read the backlog, and start your own branch from it. When the work is done, open a pull request with todays-special as its base, but do not merge it. Leave it open for my review.';
const EMBED = /^https:\/\/(github\.com|viewscreen\.githubusercontent\.com)\//;

const pulls = () => JSON.parse(execFileSync('gh', ['pr', 'list', '-R', REPOSITORY, '--state', 'all', '--base', BRANCH, '--json', 'number,url,state'], { encoding: 'utf8' }));
const log = (...parts) => console.error(new Date().toTimeString().slice(0, 8), ...parts);

export default async ({ page, say, hold, timelapse }) => {
  page.setDefaultTimeout(8000);
  const wait = (ms) => page.waitForTimeout(ms);
  const visible = (selector) => page.locator(selector).locator('visible=true').first();
  const tab = async (name) => { await page.locator('.tab', { hasText: name }).first().click(); await wait(500); };
  const command = async (text, { delay = 35 } = {}) => {
    const input = visible('.command textarea');
    await input.click();
    if (text.length > 80) await input.fill(text); else await input.pressSequentially(text, { delay });
    await wait(500);
    await input.press('Enter');
  };
  const navigatorButton = () => visible('[title="Open file navigator here"]').click();
  const branchTitle = () => visible('.files-commit').getAttribute('title');
  const pageFrame = async (match) => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const found = page.frames().find((frame) => frame !== page.mainFrame() && match.test(frame.url()));
      if (found) return found;
      await wait(250);
    }
    throw new Error(`no page showing ${match}`);
  };
  const scrollTo = (frame, target, ms) => frame.evaluate(async ({ target, ms }) => {
    const from = scrollY;
    const element = typeof target === 'string' ? document.querySelector(target) : null;
    const limit = document.documentElement.scrollHeight - innerHeight;
    const wanted = element ? element.getBoundingClientRect().top + scrollY - 90 : (typeof target === 'number' ? target : from);
    const to = Math.max(0, Math.min(limit, wanted));
    const began = performance.now();
    await new Promise((resolve) => {
      const frameStep = (now) => {
        const part = Math.min(1, (now - began) / ms);
        const eased = part < 0.5 ? 2 * part * part : 1 - ((-2 * part + 2) ** 2) / 2;
        scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
        if (part < 1) requestAnimationFrame(frameStep); else resolve();
      };
      requestAnimationFrame(frameStep);
    });
  }, { target, ms });
  // The notifications tab isn't part of the demo, and a burst of notifications docks it.
  let watching = true;
  const closer = (async () => {
    while (watching) {
      const close = page.locator('.tab', { hasText: 'notifications' }).locator('.tab-close');
      if (await close.count().catch(() => 0)) { log('closing notifications'); await close.first().click({ timeout: 1500 }).catch(() => {}); }
      await new Promise((resolve) => { setTimeout(resolve, 400); });
    }
  })();
  await page.route(EMBED, async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const headers = { ...response.headers() };
    delete headers['x-frame-options'];
    delete headers['content-security-policy'];
    return route.fulfill({ response, headers });
  });

  try {
    await navigatorButton();
    await wait(1200);
    if (!/branch HEAD/.test(await branchTitle())) throw new Error(`navigator is not on HEAD: ${await branchTitle()}`);
    await page.mouse.move(790, 480);
    await wait(500);

    await say(1);
    await hold(1);
    await say(2);
    await command('git switch -c todays-special');
    await wait(900);
    await navigatorButton();
    await wait(1200);
    if (!/branch todays-special/.test(await branchTitle())) throw new Error(`navigator is not on the branch: ${await branchTitle()}`);

    await say(3);
    await command('shell server --no-workspace');
    await wait(1500);
    await command('npm run dev');
    await page.getByText('localhost:', { exact: false }).locator('visible=true').first().waitFor();
    await wait(800);
    await tab('janus');
    await command('open http://localhost:5173');
    const site = await pageFrame(/localhost:5173/);
    await site.waitForSelector('h1');
    await wait(1000);

    log('site');
    await say(4);
    await wait(2000);
    await scrollTo(site, 'section[aria-label="Tacos"]', 1600);
    await scrollTo(site, 'section[aria-label="Drinks"]', 3300);
    await scrollTo(site, 'section[aria-label="Desserts"]', 1500);
    await wait(500);
    await scrollTo(site, '.about', 1800);
    await scrollTo(site, '.reviews', 1600);
    await wait(700);
    await scrollTo(site, 0, 1200);
    await hold(1);

    log('backlog');
    await say(5);
    for (const name of ['product', 'backlog', 'issues.md']) {
      await page.getByText(name, { exact: true }).locator('visible=true').first().dblclick();
      await wait(1100);
    }
    await page.getByText('## ready', { exact: true }).locator('visible=true').first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await say(6);
    const typingBegan = Date.now();
    for (const part of ITEM.match(/[^ ]+(?: [^ ]+){0,7} ?/g)) {
      await page.locator('*:focus').pressSequentially(part, { delay: 66 + Math.random() * 25 });
      if (/\.\s*$/.test(part)) await wait(300);
    }
    log('typed in', (Date.now() - typingBegan) / 1000);
    await page.keyboard.press('Meta+s');
    await wait(800);

    log('commit');
    await say(7);
    await visible('.files-commit').click();
    const message = page.getByLabel('Commit message');
    await message.fill('');
    await message.pressSequentially('sync: issues.md', { delay: 60 });
    await message.press('Enter');
    await page.locator('.files-commit--committed').waitFor({ timeout: 20_000 });

    log('codex');
    await say(8);
    await tab('janus');
    await command(`harness codex --model gpt-6.2-sol --effort high --no-browser with ${PROMPT}`);
    await page.locator('.tab', { hasText: 'codex' }).waitFor({ timeout: 15_000 });
    await wait(6000);
    await say(9);
    let pull = null;
    const terminal = () => page.locator('.harness-body .xterm-rows').locator('visible=true').first().innerText().catch(() => '');
    const began = Date.now();
    await timelapse(25, async () => {
      let last = '';
      let quietSince = Date.now();
      let reported = 0;
      for (;;) {
        await wait(5000);
        const text = await terminal();
        if (/hit your usage limit/i.test(text)) throw new Error('Codex hit its usage limit');
        if (text !== last) { last = text; quietSince = Date.now(); }
        const minutes = Math.floor((Date.now() - began) / 60_000);
        if (minutes > reported) { reported = minutes; log(`codex ${minutes}m:`, text.replaceAll(/\s+/g, ' ').slice(-260)); }
        if (pull === null || Date.now() - quietSince > 20_000) {
          const found = pulls();
          if (found.some((one) => one.state === 'MERGED')) throw new Error('the pull request was merged');
          pull = found.find((one) => one.state === 'OPEN') ?? null;
        }
        if (pull !== null && Date.now() - quietSince > 30_000) return;
        if (minutes >= 45) throw new Error('Codex did not finish within 45 minutes');
      }
    });
    log('codex done', pull.url, `${Math.round((Date.now() - began) / 1000)}s`);
    await hold(3);

    await tab('janus');
    await command(`open ${pull.url}`);
    const review = await pageFrame(/github\.com\/.*\/pull\//);
    await review.waitForSelector('.markdown-body, .comment-body', { timeout: 20_000 });
    await wait(1500);
    await say(10);
    await wait(1500);
    await scrollTo(review, '.markdown-body, .comment-body', 4500);
    await hold(2);
    await review.locator('a[href$="/files"], a[href$="/changes"]').first().click();
    await review.getByText('## development').first().waitFor({ timeout: 20_000 });
    await wait(2000);
    log('files');
    await say(11);
    const height = await review.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    log('files page height', height);
    await wait(2500);
    await scrollTo(review, Math.min(700, height), 2500);
    await wait(3000);
    await scrollTo(review, height, 9000);
    await hold(2);

    await tab('janus');
    await say(12);
    await command(`gh pr checkout ${pull.number}`);
    await wait(3500);
    await tab('localhost');
    const updated = await pageFrame(/localhost:5173/);
    await updated.waitForFunction(() => /special/i.test(document.body.innerText), undefined, { timeout: 20_000 });
    await wait(1000);
    await say(13);
    await updated.evaluate(() => {
      const menu = document.querySelector('section[aria-label="Tacos"]');
      const special = [...document.querySelectorAll('section')].find((one) => /special/i.test(one.innerText) && (one.compareDocumentPosition(menu) & 4));
      (special ?? menu).dataset.demoSpecial = 'yes';
    });
    await scrollTo(updated, '[data-demo-special]', 2500);
    await hold(3);
  } finally {
    watching = false;
    await closer;
  }
};
// Recorded from script.md sha256:20be6ca45ea75eb99a04c962c37ab6a3d86a17685397ac92dfa37b7b192382a7
