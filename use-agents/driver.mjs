import { copyFileSync, existsSync, readdirSync } from 'node:fs';

const TASK_OPENCODE = 'Add a Barbacoa taco to src/tacos.ts: $5.25, id barbacoa, image /tacos/barbacoa.webp, alt text describing slow-braised beef with onion, cilantro and salsa verde. Copy an existing taco photo to that path as a placeholder, and update src/tacos.test.ts to match.';
const TASK_CLAUDE = 'Add a five-star review from Priya to src/reviews.ts: "Booked a flight back to Austin for the el suplex alone." Update any test that counts the sample reviews to match.';
const TASK_CODEX = 'Raise maxQuantity in src/cart.ts from 10 to 12. Update src/cart.test.ts where it assumes the old limit.';
const log = (...parts) => console.error(new Date().toTimeString().slice(0, 8), ...parts);

export default async ({ page, say, hold, timelapse }) => {
  page.setDefaultTimeout(8000);
  const wait = (ms) => page.waitForTimeout(ms);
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
  // Wait for a harness prompt: press Enter through any first-run or trust screen, and call it
  // ready once a prompt marker shows and the screen stops changing.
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

    // 1: open OpenCode, type its task during the hold, Enter as line 2 starts.
    await ready('harness opencode --model opencode-go/muse-ember-1.1');
    await say(1);
    await key('Enter');
    await active('opencode');
    await waitReady('opencode', [/Ask anything/]);
    await typeHarness(TASK_OPENCODE);
    await say(2);
    await key('Enter');
    await hold(2);

    // 2: Claude Code in a second tab, its task as line 4 starts.
    await tab('janus');
    await ready('harness claude --model claude-sonnet-5-6');
    await say(3);
    await say(4);
    await key('Enter');
    await active('claude');
    await waitReady('claude', [/❯\s*Try/, /fix lint errors/]);
    await typeHarness(TASK_CLAUDE);
    await key('Enter');
    await hold(2);

    // 3: Codex in a third tab, its task as line 6 starts.
    await tab('janus');
    await ready('harness codex');
    await say(5);
    await say(6);
    await key('Enter');
    await active('codex');
    await waitReady('codex', [/Codex/, /›/]);
    await typeHarness(TASK_CODEX);
    await key('Enter');
    await hold(3);

    // 4: bare `harness` opens the dialog as line 8 starts; point at each toggle.
    await tab('janus');
    await ready('harness');
    await say(7);
    await say(8);
    await key('Enter');
    const dialog = page.locator('.modal.harness-launch');
    await dialog.waitFor({ timeout: 15_000 });
    await wait(700);
    for (const toggle of ['Workspace', 'Auto-approve', 'E2E browser', 'MCP server', 'Memory', 'Auto-resume']) {
      const box = dialog.locator('label.harness-launch-check', { hasText: toggle }).first();
      if (await box.count()) { await glide(box); await wait(900); }
    }
    await glide(dialog.locator('button', { hasText: 'Cancel' }).first());
    await say(9);
    await dialog.locator('button', { hasText: 'Cancel' }).first().click();
    await wait(500);

    // 5: hover OpenCode's workspace flag, open a sibling shell with the plus button.
    await tab('opencode');
    const workspaceFlag = page.locator('.tab-body:visible .tab-flag[aria-label*="orkspace"]').first();
    if (await workspaceFlag.count()) { await glide(workspaceFlag); await wait(1200); }
    await page.locator('.tab-body:visible .tab-launch-shell').first().click();
    await wait(1500);

    // 6: serve the clone, then back to OpenCode for the time-lapse.
    {
      const workspaceBase = 'temp/demo-app/work/.janissary/workspace';
      const cloneName = readdirSync(workspaceBase).find((entry) => entry.startsWith('opencode'));
      if (!cloneName) throw new Error(`no opencode workspace clone under ${workspaceBase}`);
      copyFileSync('demos/use-agents/data/hello.html', `${workspaceBase}/${cloneName}/hello.html`);
      log('copied hello.html into', cloneName, existsSync(`${workspaceBase}/${cloneName}/hello.html`));
    }
    await page.locator('.tab-body:visible .harness-body .xterm-screen').first().click().catch(() => {});
    await page.keyboard.type('python3 -m http.server 4317', { delay: 10 });
    await key('Enter');
    await wait(1200);
    await tab('opencode');
    await say(10);
    await hold(2);
    await say(11);
    log('timelapse: waiting for opencode menu task');
    await timelapse(20, async () => {
      const start = Date.now();
      let busySeen = false;
      let lastText = '';
      let stablePolls = 0;
      let idlePolls = 0;
      for (;;) {
        const text = await page.locator('.tab-body:visible .harness-body .xterm-rows').first().textContent().catch(() => '');
        if (limitHit(text ?? '')) throw new Error('opencode hit its usage limit during the menu task');
        // The task may already have finished before this wait begins (it is short), so the
        // completion summary or a stable idle prompt ends the wait as well as busy-to-idle.
        if (/Added Barbacoa|Verified:/.test(text ?? '')) break;
        const busy = await label('opencode').locator('.dot.busy').count().catch(() => 0);
        if (busy) { busySeen = true; idlePolls = 0; }
        else if (busySeen) { idlePolls += 1; if (idlePolls >= 3) break; }
        if (text && text === lastText && /ctrl\+p commands/.test(text)) {
          stablePolls += 1;
          if (stablePolls >= 6) break;
        } else stablePolls = 0;
        lastText = text ?? '';
        if (Date.now() - start > 300_000) throw new Error('opencode menu task did not finish within five minutes');
        await wait(600);
      }
      await wait(1000);
    });
    log('timelapse done');
    await tab('janus');
    await ready('open http://127.0.0.1:4317/hello.html');
    await say(12);
    await key('Enter');
    {
      const start = Date.now();
      for (;;) {
        const frame = page.frames().find((one) => one.url().includes(':4317/hello'));
        const text = frame ? await frame.evaluate(() => document.body?.innerText ?? '').catch(() => '') : '';
        if (/Workspace page/.test(text)) break;
        if (Date.now() - start > 30_000) throw new Error('the web tab never showed the Workspace page heading');
        await wait(500);
      }
    }
    await hold(3);

    // 7: the strip shows all three agents; then the notifications scene.
    await tab('janus');
    await say(13);
    await hold(2);
    watching = false;
    await ready('notifications right');
    await say(14);
    await key('Enter');
    await active('notifications').catch(() => {});
    await wait(1600);
    const feed = page.locator('.tab-body:visible').first();
    await glide(feed.locator('*', { hasText: /Auto-approved/ }).first()).catch(() => {});
    await wait(6000);
    await tab('janus');
    await ready('close notifications');
    await key('Enter');
    watching = true;
    await wait(600);

    // 8: a remote OpenCode tab on thecandykingdom.
    await tab('janus');
    await ready('harness opencode as build on thecandykingdom');
    await say(15);
    await say(16);
    await key('Enter');
    await active('build');
    await waitReady('remote opencode', [/Ask anything/], 300_000);
    await hold(2);

    // 9: close the four agent tabs, then play OpenCode's recording back.
    await tab('janus');
    await ready('close build');
    await say(17);
    await key('Enter');
    await wait(1200);
    await ready('close claude');
    await key('Enter');
    await wait(1200);
    await ready('close codex');
    await key('Enter');
    await wait(1200);
    await ready('close opencode');
    await key('Enter');
    await wait(1200);
    await hold(2);
    await ready('play opencode');
    await say(18);
    await key('Enter');
    await wait(2500);
    await hold(3);
  } finally {
    stopped = true;
    await closer;
  }
};
// Recorded from script.md sha256:6e84a08f2722b15ae347447c142e2395cbd800e38c24ccc2ed7eaae1bf12d9a3
