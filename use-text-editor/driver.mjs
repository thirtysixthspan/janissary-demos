export default async ({ page, say: speak, hold }) => {
  page.setDefaultTimeout(8000);
  const wait = (ms) => page.waitForTimeout(ms);
  // Each action waits for the second of its line that names it, so a slow step doesn't push back the next.
  let began = 0;
  const say = async (passage) => { await speak(passage); began = Date.now(); };
  const at = async (second) => { const left = began + second * 1000 - Date.now(); if (left > 0) await wait(left); };
  const visible = (selector) => page.locator(selector).locator('visible=true').first();
  const label = (name) => page.locator('.tab', { hasText: name }).first();
  const tab = async (name) => { await label(name).click({ position: { x: 24, y: 12 } }); await wait(300); };
  const active = (name) => page.locator('.tab.active', { hasText: name }).first().waitFor();
  const row = (text) => page.locator('.editor-row', { hasText: text }).locator('visible=true').first();
  const entry = (name) => page.locator('.files-row', { hasText: name }).locator('visible=true').first();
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
    await input.pressSequentially(text, { delay });
    // The recorded picture runs a little behind the typing, so let it catch up.
    await wait(450);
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
    await page.mouse.move(point.x, point.y, { steps: 18 });
    await page.mouse.click(point.x, point.y);
    await wait(350);
  };
  // The middle of a word inside an editor row, measured from the text on screen.
  const wordPoint = (rowText, word) => page.evaluate(([inRow, find]) => {
    for (const element of document.querySelectorAll('.editor-row')) {
      if (!element.textContent.includes(inRow) || element.offsetParent === null) continue;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const at = walker.currentNode.data.indexOf(find);
        if (at === -1) continue;
        const range = document.createRange();
        range.setStart(walker.currentNode, at);
        range.setEnd(walker.currentNode, at + find.length);
        const box = range.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      }
    }
    return null;
  }, [rowText, word]);
  // The notifications tab isn't part of the demo, and a burst of notifications docks it.
  let watching = true;
  const closer = (async () => {
    while (watching) {
      const close = page.locator('.tab', { hasText: 'notifications' }).locator('.tab-close');
      if (await close.count().catch(() => 0)) await close.first().click({ timeout: 1500 }).catch(() => {});
      await new Promise((resolve) => { setTimeout(resolve, 400); });
    }
  })();

  try {
    // Start on a finished screen, not on the shell still loading.
    await visible('.command textarea').waitFor();
    await page.getByText('Loading shell').waitFor({ state: 'hidden' });
    await wait(1500);
    await say(1);
    await at(1.4);
    await ready('open specials.md', 70);

    await say(2);
    await key('Enter');
    await active('specials.md');
    await hold(1);

    await label('specials.md').locator('.tab-close').click();
    await tab('janus');
    await ready('edit src/tacos.ts');

    await say(3);
    await key('Enter');
    await active('tacos.ts');
    await row('al-pastor').waitFor();
    await hold(1);

    await tab('janus');
    await ready('edit src/cart.ts:118');
    await say(4);
    await key('Enter');
    await active('cart.ts');
    await row('function save(').waitFor();
    await hold(1.5);

    await tab('janus');
    const opener = visible('[title="Open file navigator here"]');
    await glide(opener, 0, 24);
    await say(5);
    await at(1.7);
    await opener.click();
    await entry('src').waitFor();
    await at(3.3);
    await entry('src').dblclick();
    await entry('style.css').waitFor();
    await glide(entry('style.css'));
    await at(5.8);
    await entry('style.css').dblclick();
    await active('style.css');
    await hold(1);

    await tab('tacos.ts');
    await glide(visible('.editor-reveal-button'), 0, 24);
    await say(6);
    await at(1.7);
    await visible('.editor-reveal-button').click();
    await page.locator('.files-row.selected, .files-row--selected', { hasText: 'tacos.ts' }).first().waitFor();
    await hold(1.5);
    await label('navigator').locator('.tab-close').click();
    for (const name of ['style.css', 'cart.ts']) await label(name).locator('.tab-close').click();
    await tab('tacos.ts');

    await say(7);
    const first = await center(row("name: 'Al Pastor'").locator('.editor-gutter'));
    const last = await center(row('al-pastor.webp').locator('.editor-gutter'));
    await page.mouse.move(first.x, first.y, { steps: 12 });
    await page.mouse.down();
    await page.mouse.move(last.x, last.y, { steps: 14 });
    await page.mouse.up();
    await at(1.9);
    await key('Meta+/');
    await row("// name: 'Al Pastor'").waitFor();
    await at(4.6);
    await key('Meta+/');
    await hold(0.5);
    await say(8);
    await at(2.7);
    await key('Meta+]');
    await at(3.3);
    await key('Meta+]');
    await at(4.7);
    await key('Meta+[');
    await at(5.3);
    await key('Meta+[');
    await hold(1);

    await say(9);
    await at(1.5);
    const word = await wordPoint('Adobo pork', 'cilantro');
    await page.mouse.move(word.x, word.y, { steps: 15 });
    await at(2.4);
    await page.mouse.click(word.x, word.y);
    for (const second of [3.4, 4.5, 5.1, 5.7]) { await at(second); await key('Meta+d'); }
    await at(6.9);
    await page.keyboard.type('coriander', { delay: 90 });
    await row('Shredded beef with melted cheese, onion and coriander').waitFor();
    await hold(1);

    await key('Escape');
    await say(10);
    await at(1.4);
    await key('Meta+f');
    await visible('.editor-find input').waitFor();
    await page.keyboard.type('birria', { delay: 110 });
    await at(3.9);
    await key('ArrowDown');
    await at(5);
    await key('ArrowDown');
    await hold(1);
    await key('Enter');

    await glide(visible('.editor-save-button'), 0, 24);
    await say(11);
    await at(3.4);
    await key('Meta+s');
    await visible('.editor-saved').waitFor();
    await hold(1);

    await tab('janus');
    await ready('edit todo.md');
    await say(12);
    await key('Enter');
    await active('todo.md');
    await visible('.editor-name-input').waitFor();
    await at(2.6);
    await key('Enter');
    await at(4.4);
    await page.keyboard.type("# To do\n\nTidy up these files:\n\n", { delay: 35 });
    await at(7.1);
    await key('Meta+s');
    await visible('.editor-saved').waitFor();
    await hold(1);
    await visible('.editor-reveal-button').click();
    await entry('todo.md').waitFor();
    await wait(500);
    if (!(await entry('cart-setup.ts').count())) await entry('src').dblclick();
    await entry('cart-setup.ts').waitFor();
    await say(13);
    await at(1.4);
    await entry('cart-controls.ts').click();
    await at(2.2);
    await entry('cart-setup.ts').click({ modifiers: ['Shift'] });
    await at(2.9);
    const picked = await center(entry('cart-dialog.ts').locator('span').last());
    await page.mouse.move(picked.x, picked.y, { steps: 10 });
    await page.mouse.down();
    const target = await center(row('Tidy up these files:'));
    await page.mouse.move(target.x - 100, target.y + 90, { steps: 30 });
    await at(4.7);
    await page.mouse.up();
    await row('src/cart-setup.ts').waitFor();
    await hold(1.5);
    await key('Meta+s');
    await visible('.editor-saved').waitFor();
    await label('navigator').locator('.tab-close').click();
    await label('todo.md').locator('.tab-close').click();
    await tab('tacos.ts');

    await split();
    await ready('node add-taco.mjs', 40);
    await say(14);
    await at(4.4);
    await key('Enter');
    await row("name: 'Quesabirria'").waitFor();
    await hold(2);

    await split();
    await tab('janus');
    await ready('edit specials.md', 30);
    await key('Enter');
    await active('specials.md');
    await row('Tell you friends').waitFor();
    const end = await center(row('Tell you friends'));
    const line = await row('Tell you friends').boundingBox();
    await page.mouse.click(end.x, end.y + line.height);
    await key('Meta+ArrowDown');
    await say(15);
    await at(3.3);
    await page.keyboard.type('>');
    await at(4.3);
    await page.keyboard.type(' assistant', { delay: 40 });
    await at(5.5);
    await page.keyboard.type(' fix the grammar', { delay: 40 });
    await hold(0.3);
    await key('Enter');
    await visible('.editor-diff-add').waitFor({ timeout: 60_000 });

    await say(16);
    const accept = page.locator('.editor-diff-controls button[title="Accept"]');
    await glide(accept.first(), -30, 0);
    await at(6.1);
    while (await accept.count()) { await accept.first().click(); await wait(500); }
    await hold(1);

    await say(17);
    await at(0.5);
    await label('specials.md').locator('span:not(.dot):not(.tab-badge)').first().dblclick();
    const rename = visible('.tab-rename-input');
    await rename.waitFor();
    await rename.fill('');
    await rename.pressSequentially('grill.md', { delay: 80 });
    await at(2.8);
    await rename.press('Enter');
    await active('grill.md');
    await at(3.3);
    await tab('janus');
    await ready('ls *.md', 20);
    await key('Enter');
    await hold(2);

    await tab('grill.md');
    await say(18);
    await at(0.5);
    await label('grill.md').locator('.tab-close').click();
    const save = page.getByRole('button', { name: /^Save/ }).last();
    await save.waitFor();
    await glide(save, 0, 34);
    await at(5);
    await save.click();
    await label('grill.md').waitFor({ state: 'detached' });
    await hold(1);
    await tab('tacos.ts');
    await say(19);
    await hold(2);
  } finally {
    watching = false;
    await closer;
  }
};
// Recorded from script.md sha256:8aad9c5fd39a9b455da7d12a8614d526869a360a6b8f7fbc3fda8725d72560ce
