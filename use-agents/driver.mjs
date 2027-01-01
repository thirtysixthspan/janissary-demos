import { existsSync, readFileSync } from 'node:fs';

const TASK_CODEX_BARBACOA = 'Generate a photo of a barbacoa taco and save it at /tacos/barbacoa.jpg first — do not copy an existing photo. Then add a Barbacoa taco to src/tacos.ts: $5.25, id barbacoa, image /tacos/barbacoa.jpg, alt text describing slow-braised beef with onion, cilantro and salsa verde, and update src/tacos.test.ts to match.';
const TASK_CLAUDE = 'Add a five-star review from Priya to src/reviews.ts: "Booked a flight back to Austin for the el suplex alone." Update any test that counts the sample reviews to match.';
const TASK_OPENCODE_CART = 'Raise maxQuantity in src/cart.ts from 10 to 12. Update src/cart.test.ts where it assumes the old limit.';
const log = (...parts) => console.error(new Date().toTimeString().slice(0, 8), ...parts);

export default async ({ page, say: speak, hold, timelapse }) => {
  page.setDefaultTimeout(8000);
  const wait = (ms) => page.waitForTimeout(ms);
  let began = 0;
  const say = async (passage) => { await speak(passage); began = Date.now(); };
  const at = async (second) => { const left = began + second * 1000 - Date.now(); if (left > 0) await wait(left); };
  const visible = (selector) => page.locator(selector).locator('visible=true').first();
  const label = (name) => page.locator('.tab', { hasText: name }).first();
  const tab = async (name) => { await label(name).click({ position: { x: 24, y: 12 } }); await wait(400); };
  const active = (name) => page.locator('.tab.active', { hasText: name }).first().waitFor();
  const key = (chord) => page.keyboard.press(chord);
  const center = async (locator) => {
    const box = await locator.boundingBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const glide = async (locator, dx = 0, dy = 0) => {
    const point = await center(locator);
    await page.mouse.move(point.x + dx, point.y + dy, { steps: 18 });
  };
  // Typed ahead of its line, so Enter can land exactly as the line starts.
  const ready = async (text, delay = 30) => {
    const input = visible('.command textarea');
    await input.click();
    if (text.length > 60) await input.fill(text); else await input.pressSequentially(text, { delay });
    await wait(450);
  };
  const harnessText = () => page.locator('.tab-body:visible .harness-body .xterm-rows').first()
    .innerText().catch(() => '');
  const limitHit = (text) => /usage limit|limit reached|hit your limit|quota.*exceeded/i.test(text);
  // Wait for a harness prompt: answer a remote clone offer with y, press Enter through any
  // first-run, trust, or external-imports screen, fail loudly on a login screen, and call it
  // ready only once a prompt marker shows and the screen stops changing.
  const waitReady = async (name, markers, timeoutMs = 150_000) => {
    const start = Date.now();
    let last = '';
    let stable = 0;
    for (;;) {
      const text = await harnessText();
      const flat = text.replaceAll(/\s+/g, ' ');
      if (limitHit(flat)) throw new Error(`${name} hit its usage limit`);
      if (/select login method|how do you want to sign in|sign in with your/i.test(flat)) {
        throw new Error(`${name} is not signed in (login screen)`);
      }
      if (/has no clone of this project|is not a clone of this project/.test(flat)) {
        log(name, 'clone offer, answering y');
        await page.keyboard.type('y');
        await wait(1500);
        last = '';
        stable = 0;
        continue;
      }
      if (/enter to continue|enter to confirm|external imports|choose the text style|let'?s get started|syntax highlighting|disable highlighting/i.test(flat)
        || /trust this folder|do you trust|trust the files|trusted source|1\.?\s*Yes,? (I trust|continue)/i.test(flat)) {
        log(name, 'first-run screen, pressing Enter');
        await key('Enter');
        await wait(900);
        last = '';
        stable = 0;
        continue;
      }
      const marked = markers.some((marker) => marker.test(flat));
      if (marked && flat === last && flat.length > 0) {
        stable += 1;
        if (stable >= 2) return flat;
      } else stable = 0;
      last = flat;
      if (Date.now() - start > timeoutMs) {
        throw new Error(`${name} never showed a prompt. Screen tail: ${flat.slice(-400)}`);
      }
      await wait(500);
    }
  };
  const typeHarness = async (task) => {
    const head = task.split(/\s+/).slice(0, 4).join(' ');
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.locator('.tab-body:visible .harness-body .xterm-screen').first().click();
      await wait(300);
      await page.keyboard.type(task, { delay: 8 });
      await wait(600);
      if ((await harnessText()).replaceAll(/\s+/g, ' ').includes(head)) return;
      log('task not visible after typing, retrying', attempt);
    }
  };
  const frameText = async (match) => {
    const frame = page.frames().find((one) => match.test(one.url()));
    return frame ? await frame.evaluate(() => document.body?.innerText ?? '').catch(() => '') : '';
  };
  const waitFrameText = async (match, pattern, what, timeoutMs = 60_000) => {
    const start = Date.now();
    for (;;) {
      if (pattern.test(await frameText(match))) return;
      if (Date.now() - start > timeoutMs) throw new Error(`never showed ${what}`);
      await wait(600);
    }
  };
  // The notifications tab isn't part of the demo until its scene, and a burst of notifications
  // docks it, so close it on sight while `watching`; pause it for the notifications scene.
  let watching = true;
  let stopped = false;
  const closer = (async () => {
    while (!stopped) {
      if (watching) {
        const close = page.locator('.tab', { hasText: 'notifications' }).locator('.tab-close');
        if (await close.count().catch(() => 0)) await close.first().click({ timeout: 1500 }).catch(() => {});
      }
      await new Promise((resolve) => { setTimeout(resolve, 400); });
    }
  })();

  try {
    await visible('.command textarea').waitFor();
    await page.getByText('Loading shell').waitFor({ state: 'hidden' }).catch(() => {});
    await wait(1200);

    // 1: file navigator docked left; no action until line 1's first sentence has been spoken,
    // then Codex's launch is typed and entered.
    await ready('files left');
    await key('Enter');
    await page.locator('.files-row:visible').filter({ hasText: 'src' }).first().waitFor({ timeout: 20_000 });
    await wait(1200);
    await say(1);
    await at(4.7);
    await ready('harness codex');
    await key('Enter');
    await active('codex');
    await waitReady('codex', [/Codex/, /›/]);

    // 2: Codex's barbacoa task (with a generated photo) is typed as line 2 speaks of typing
    // into the harness tab, submitted near its end — before the sibling shell exists.
    await say(2);
    await typeHarness(TASK_CODEX_BARBACOA);
    await at(6.5);
    await key('Enter');
    await hold(2);

    // 3: workspace flag hover at line 3's start; the plus button is clicked as the line
    // reaches the sentence that names it.
    await say(3);
    const workspaceFlag = page.locator('.tab-body:visible .tab-flag[aria-label*="orkspace"]').first();
    if (await workspaceFlag.count()) { await glide(workspaceFlag); }
    await at(6);
    if (await workspaceFlag.count()) await workspaceFlag.hover().catch(() => {});
    const tabsBeforeSibling = await page.locator('.tab').allTextContents();
    await page.locator('.tab-body:visible .tab-launch-shell').first().click();
    await wait(1500);
    const tabsAfterSibling = await page.locator('.tab').allTextContents();
    const siblingTab = tabsAfterSibling.find((name) => !tabsBeforeSibling.includes(name))?.trim();
    if (!siblingTab) throw new Error('sibling shell tab never appeared');
    log('sibling shell tab', siblingTab);
    await hold(2);

    // 4: while Codex works, the sibling shell installs and serves the site; open it in a web
    // tab, scrolled to the tacos list, where barbacoa is not yet present.
    await tab(siblingTab);
    await page.locator('.tab-body:visible .harness-body .xterm-screen').first().click().catch(() => {});
    await page.keyboard.type('npm install && npm run dev', { delay: 10 });
    await key('Enter');
    {
      const start = Date.now();
      const menuPath = 'temp/demo-app/work/.janissary/workspace/codex/src/tacos.ts';
      for (;;) {
        const text = await harnessText();
        if (/localhost:5173|Local:\s+http:\/\/localhost:5173/.test(text)) break;
        // Log if Codex's edit lands early, so a take that shows the new taco in the
        // before frame is diagnosable from the recording log.
        if (existsSync(menuPath) && /barbacoa/i.test(readFileSync(menuPath, 'utf8'))) {
          log('warning: barbacoa already in workspace tacos.ts while dev server starts');
        }
        if (Date.now() - start > 240_000) throw new Error('dev server never showed localhost:5173 in the sibling shell');
        await wait(1000);
      }
    }
    await tab('janus');
    await say(4);
    await ready('open http://localhost:5173');
    await at(3);
    await key('Enter');
    await waitFrameText(/:5173/, /taco/i, 'the site menu in the web tab');
    await page.frames().find((one) => /:5173/.test(one.url()))
      ?.evaluate(() => document.querySelector('section[aria-label="Tacos"]')?.scrollIntoView()).catch(() => {});
    await wait(900);
    if (/barbacoa/i.test(await frameText(/:5173/))) {
      throw new Error('barbacoa is already in the web tab list before Codex finished');
    }
    await hold(3);

    // 5: the one Claude launch, on the remote host, with the review task.
    await tab('janus');
    await ready('harness claude on thecandykingdom');
    await say(5);
    await key('Enter');
    await active('claude');
    await waitReady('remote claude', [/❯\s*Try/, /fix lint errors/], 300_000);
    await say(6);
    await typeHarness(TASK_CLAUDE);
    await at(5);
    await key('Enter');

    // 6: OpenCode launched through the New harness dialog, model typed in.
    await tab('janus');
    await ready('harness');
    await say(7);
    await key('Enter');
    const dialog = page.locator('.modal.harness-launch');
    await dialog.waitFor({ timeout: 15_000 });
    await wait(700);
    await dialog.locator('label', { hasText: 'Harness' }).locator('select').selectOption('opencode');
    await wait(500);
    const modelInput = dialog.locator('input[aria-label="Model"]').first();
    await modelInput.click();
    await modelInput.pressSequentially('opencode-go/muse-ember-1.1', { delay: 30 });
    await wait(700);
    await key('Tab');
    await wait(400);
    await glide(dialog.locator('button', { hasText: 'Create' }).first());
    await say(8);
    await dialog.locator('button', { hasText: 'Create' }).first().click();
    await active('opencode');
    await waitReady('opencode', [/Ask anything/]);
    await typeHarness(TASK_OPENCODE_CART);
    await at(12);
    await key('Enter');
    await hold(2);
    await say(9);

    // 7: sandbox passage on the Codex tab, then the time-lapse to its finish.
    await tab('codex');
    await say(10);
    await say(11);
    await at(1.5);
    await tab('localhost');
    log('timelapse: waiting for barbacoa in the web tab');
    await timelapse(20, async () => {
      const start = Date.now();
      for (;;) {
        if (/barbacoa/i.test(await frameText(/:5173/))) break;
        if (Date.now() - start > 300_000) throw new Error('barbacoa never appeared in the web tab within five minutes');
        await wait(700);
      }
      await wait(1000);
    });
    log('timelapse done');
    await page.frames().find((one) => /:5173/.test(one.url()))
      ?.evaluate(() => {
        const heading = [...document.querySelectorAll('h2, h3, h4')]
          .find((el) => el.textContent.trim() === 'Barbacoa');
        (heading ?? document.querySelector('section[aria-label="Tacos"]'))?.scrollIntoView({ block: 'center' });
      }).catch(() => {});
    await wait(900);
    await hold(2);

    // 8: dots and flags, then a visit to each finished tab in turn.
    await tab('janus');
    await say(12);
    await hold(2);
    {
      const start = Date.now();
      const names = ['opencode', 'claude', 'codex'];
      const seenBusy = new Set();
      let idlePolls = 0;
      for (;;) {
        let anyBusy = false;
        for (const name of names) {
          if (await label(name).locator('.dot.busy').count().catch(() => 0)) { seenBusy.add(name); anyBusy = true; }
        }
        idlePolls = anyBusy ? 0 : idlePolls + 1;
        if (idlePolls >= 3) break;
        if (Date.now() - start > 300_000) throw new Error(`not all harnesses finished; busy seen: ${[...seenBusy].join(', ')}`);
        await wait(700);
      }
    }
    await say(13);
    await tab('codex');
    const codexBody = page.locator('.tab-body:visible .harness-body').first();
    const codexBox = await codexBody.boundingBox().catch(() => null);
    if (codexBox) {
      await page.mouse.move(codexBox.x + codexBox.width / 2, codexBox.y + codexBox.height / 2);
      await page.mouse.wheel(0, 6000);
      await wait(400);
      await page.mouse.wheel(0, 6000);
    }
    await wait(2500);
    await tab('claude');
    await wait(2500);
    await tab('opencode');
    await wait(2500);
    await tab('janus');
    await hold(2);

    // 9: notifications docked right, shown, then closed by name.
    watching = false;
    await ready('notifications right');
    await say(14);
    await key('Enter');
    await wait(1600);
    await wait(5000);
    await tab('janus');
    await ready('close notifications');
    await key('Enter');
    watching = true;
    await wait(600);

    // 10: close the three harness tabs, then play Codex back for at least ten seconds.
    await ready('close claude');
    await say(15);
    await key('Enter');
    await wait(1200);
    await ready('close codex');
    await key('Enter');
    await wait(1200);
    await ready('close opencode');
    await key('Enter');
    await wait(1200);
    await hold(2);
    await ready('play codex');
    await say(16);
    await key('Enter');
    await wait(11_000);
    await hold(3);
  } finally {
    stopped = true;
    await closer;
  }
};
// Recorded from script.md sha256:be25876a68a99a28523ba1809984063ad3e48646102cb54cb8a7c6e32d014328
