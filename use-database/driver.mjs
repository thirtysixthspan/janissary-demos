const PROMPT = "Could you set up the shop database I just made? Its file is .janissary/db/sqlite/shop.sqlite. Invent a few ingredients and what a portion of each costs, and a few tacos using them. Keep three simple tables called ingredients, tacos, and taco_ingredients, with name, cost, and price where they belong. Price each taco from its ingredients' costs plus two dollars, rounded up to the nearest quarter. Make most of them ten dollars or more, by giving those tacos a pricier ingredient or two, and keep just two under ten dollars.";
const JOIN_SQL = 'SELECT t.name, GROUP_CONCAT(i.name) AS ingredients, SUM(i.cost) AS cost, t.price FROM tacos t JOIN taco_ingredients r ON r.taco_id = t.id JOIN ingredients i ON i.id = r.ingredient_id GROUP BY t.id ORDER BY t.price DESC';

export default async ({ page, say: speak, hold, notifications }) => {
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
  const entry = (name) => page.locator('.files-row:visible').filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`) }).first();
  const sql = () => page.locator('.tab-body:visible .sql-tab').first();
  const sqlObject = async () => (await sql().locator('.sql-grid-object').textContent().catch(() => ''))?.trim();
  const waitObject = async (name) => {
    const start = Date.now();
    while ((await sqlObject()) !== name) {
      if (Date.now() - start > 15_000) throw new Error(`SQL tab never showed ${name} (showing ${await sqlObject()})`);
      await wait(300);
    }
  };
  const columnIndex = async (column) => {
    const heads = await sql().locator('th.sql-column-head .sql-head-name').allTextContents();
    const index = heads.map((h) => h.trim()).indexOf(column);
    if (index === -1) throw new Error(`no column ${column} (heads: ${heads.join(', ')})`);
    return index;
  };
  const rowCount = async () => sql().locator('table.sql-grid tbody tr[data-row]').count();
  const cellText = async (rowIndex, column) => {
    const index = await columnIndex(column);
    return (await sql().locator(`table.sql-grid tbody tr[data-row="${rowIndex}"] td`).nth(2 + index).textContent())?.trim();
  };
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
    await visible('.command textarea').waitFor();
    await page.getByText('Loading shell').waitFor({ state: 'hidden' }).catch(() => {});
    await wait(1200);

    await say(1);
    await at(1.6);
    await ready('db sqlite create shop');
    await say(2);
    await key('Enter');
    await wait(700);
    await say(3);
    await hold(1);

    await ready('harness opencode --no-workspace --no-browser --model opencode-go/muse-ember-1.1 --effort max');
    await say(4);
    await key('Enter');
    await active('opencode');
    const screen = (text) => page.locator('.harness-body .xterm-rows', { hasText: text }).locator('visible=true').first();
    await screen('Ask anything').waitFor({ timeout: 90_000 });
    await hold(2);

    await say(5);
    await page.locator('.harness-body .xterm-screen').locator('visible=true').first().click();
    await page.keyboard.type(PROMPT, { delay: 8 });
    await say(6);
    await key('Enter');
    // Wait for the agent to finish: its tab's busy dot comes, then goes.
    {
      const start = Date.now();
      let busySeen = false;
      for (;;) {
        const text = await page.locator('.harness-body .xterm-rows').first().textContent().catch(() => '');
        if (/usage limit|limit reached|hit your limit/i.test(text ?? '')) throw new Error('OpenCode hit its usage limit');
        if (await label('opencode').locator('.dot.busy').count().catch(() => 0)) busySeen = true;
        else if (busySeen) break;
        if (Date.now() - start > 180_000) throw new Error('OpenCode did not finish within three minutes');
        await wait(500);
      }
      await wait(1000);
    }

    await say(7);
    await tab('janus');
    await ready('db sqlite query shop SELECT name, price FROM tacos ORDER BY price DESC');
    await say(8);
    await key('Enter');
    await wait(800);
    // Verify the generated shape from the printed table: at least four tacos, exactly two under 10.
    {
      let verdict = null;
      for (let attempt = 0; attempt < 12 && !verdict; attempt++) {
        const text = await page.locator('.tab-body:visible').first().innerText().catch(() => '');
        const atEcho = text.lastIndexOf('ORDER BY price DESC');
        const segment = atEcho === -1 ? '' : text.slice(atEcho);
        const countLine = segment.match(/\((\d+) rows?\)/);
        const lines = segment.split('\n');
        const header = lines.findIndex((l) => l.trim() === 'name price');
        if (countLine && header !== -1) {
          const prices = [];
          for (const line of lines.slice(header + 1)) {
            if (/\(\d+ rows?\)/.test(line)) break;
            if (!line.trim() || /^[-─ ]+$/.test(line.trim())) continue;
            const token = line.trim().split(/\s+/).pop();
            const value = Number(token);
            if (Number.isFinite(value)) prices.push(value);
          }
          verdict = { rows: Number(countLine[1]), prices };
        } else await wait(600);
      }
      if (!verdict) throw new Error('could not read the taco prices back from the janus tab');
      const under = verdict.prices.filter((p) => p < 10).length;
      if (verdict.rows < 4 || verdict.prices.length !== verdict.rows || under !== 2) {
        throw new Error(`generated tacos fail the shape check: rows=${verdict.rows} prices=${verdict.prices.join(',')}`);
      }
    }
    await hold(1.5);

    await say(9);
    await tab('janus');
    const opener = visible('[title="Open file navigator here"]');
    await say(10);
    await at(1.2);
    await opener.click();
    await entry('.janissary').waitFor({ timeout: 15_000 });
    await at(2.6);
    await entry('.janissary').dblclick();
    await entry('db').waitFor();
    await at(3.9);
    await entry('db').dblclick();
    await entry('sqlite').waitFor();
    await at(5.1);
    await entry('sqlite').dblclick();
    await entry('shop.sqlite').waitFor();
    await glide(entry('shop.sqlite'));
    await hold(2.5);
    await label('navigator').locator('.tab-close').click().catch(() => {});
    await tab('janus');
    await ready('sql database shop');
    await say(11);
    await say(12);
    await key('Enter');
    await active('shop');
    await sql().locator('table.sql-grid').waitFor({ timeout: 15_000 });
    await hold(1);

    await say(13);
    const tableSelect = sql().locator('select.sql-table');
    await at(1.6);
    await tableSelect.click();
    await wait(700);
    await tableSelect.selectOption('ingredients');
    await waitObject('ingredients');
    await say(14);
    await at(1.2);
    await tableSelect.click();
    await wait(700);
    await tableSelect.selectOption('tacos');
    await waitObject('tacos');

    await say(15);
    await hold(1);

    await say(16);
    await at(1.0);
    await sql().locator('button[aria-label="Filter price"]').click();
    await sql().locator('select[aria-label="price operator"]').waitFor();
    await sql().locator('select[aria-label="price operator"]').selectOption('lt');
    await sql().locator('input[aria-label="price value"]').pressSequentially('10', { delay: 90 });
    await at(3.6);
    await sql().getByRole('button', { name: 'Apply', exact: true }).click();
    {
      const start = Date.now();
      while ((await rowCount()) !== 2) {
        if (Date.now() - start > 10_000) throw new Error(`price filter did not narrow to two rows (rows=${await rowCount()})`);
        await wait(300);
      }
    }
    await hold(1);

    await say(17);
    await say(18);
    await sql().getByRole('button', { name: /Clear filters/ }).click();
    {
      const start = Date.now();
      while ((await rowCount()) < 3) {
        if (Date.now() - start > 10_000) throw new Error('Clear filters did not bring the rows back');
        await wait(300);
      }
    }
    await hold(1);

    const searchName = (await cellText(0, 'name')) ?? '';
    await say(19);
    await at(2.6);
    const search = sql().locator('input[aria-label="Search every column"]');
    await search.click();
    await search.pressSequentially(searchName, { delay: 80 });
    await at(4.4);
    await key('Enter');
    await sql().locator('.sql-filter-chip', { hasText: 'anywhere' }).waitFor({ timeout: 10_000 }).catch(() => {});
    await hold(1);

    await say(20);
    await at(0.3);
    await sql().getByRole('button', { name: 'Clear', exact: true }).click();
    await wait(700);
    const orderByPrice = sql().locator('button[title="Order by price"]');
    await at(1.9);
    await orderByPrice.click();
    await at(2.9);
    await orderByPrice.click();
    await hold(1);
    await orderByPrice.click();
    await wait(700);

    // The cell edit is typed ahead of its line, so Return can land as the line starts.
    await sql().locator('table.sql-grid tbody tr[data-row="0"] td').nth(2 + (await columnIndex('price'))).dblclick();
    const editor = sql().locator('.sql-cell-input');
    await editor.waitFor();
    const current = Number(await editor.inputValue());
    if (!Number.isFinite(current)) throw new Error(`first price cell did not read as a number: ${await editor.inputValue()}`);
    await editor.fill('');
    await editor.pressSequentially((current + 1).toFixed(2), { delay: 90 });
    await say(21);
    await key('Enter');
    await wait(800);
    await hold(1);

    await say(22);
    await at(0.6);
    await sql().locator('button[aria-label="Insert row"]').click();
    await sql().locator('.sql-insert').waitFor();
    const taken = new Set();
    for (let r = 0; r < (await rowCount()); r++) taken.add(((await cellText(r, 'name')) ?? '').toLowerCase());
    const newName = ['Mushroom', 'Potato', 'Fish', 'Cauliflower', 'Bean'].find((n) => !taken.has(n.toLowerCase())) ?? 'Special';
    await at(1.6);
    await sql().locator('input[aria-label="New name"]').pressSequentially(newName, { delay: 70 });
    await at(3.2);
    await sql().locator('input[aria-label="New price"]').pressSequentially('12.75', { delay: 70 });
    const beforeInsert = await rowCount();
    await say(23);
    await at(0.4);
    await sql().locator('.sql-insert-actions button', { hasText: 'Save' }).click();
    await sql().locator('.sql-insert').waitFor({ state: 'hidden', timeout: 10_000 });
    if ((await rowCount()) !== beforeInsert + 1) throw new Error('the inserted taco did not appear in the grid');
    await hold(1);

    await say(24);
    await at(1.2);
    {
      const rows = sql().locator('table.sql-grid tbody tr[data-row]');
      let target = null;
      for (let r = 0; r < (await rows.count()); r++) {
        if (((await cellText(r, 'name')) ?? '').toLowerCase() === newName.toLowerCase()) { target = r; break; }
      }
      if (target === null) throw new Error('the inserted taco row was not found for deletion');
      await rows.nth(target).locator('button[aria-label="Delete row"]').click();
    }
    const dialog = page.locator('[role="dialog"], .modal').filter({ hasText: 'Delete row from "tacos"?' }).last();
    await dialog.waitFor({ timeout: 10_000 });
    await at(3.3);
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
    await wait(800);
    await hold(1);

    await say(25);
    const consoleInput = sql().locator('.sql-console textarea');
    await consoleInput.click();
    await consoleInput.fill(JOIN_SQL);
    await say(26);
    await key('Enter');
    await sql().locator('.sql-readonly', { hasText: "statement's result" }).waitFor({ timeout: 15_000 });
    await hold(1);

    await say(27);
    const firstIngredient = ((await cellText(0, 'ingredients')) ?? '').split(',')[0].trim();
    if (!firstIngredient) throw new Error('the join result named no ingredient in its first row');
    await consoleInput.click();
    await consoleInput.fill(`UPDATE ingredients SET cost = cost + 0.10 WHERE name = '${firstIngredient.replaceAll("'", "''")}'`);
    await say(28);
    await key('Enter');
    {
      // The write's notification reads OK in this build, and the grid returning to the tacos table
      // is the same evidence: a statement result only gives way to the table after a write.
      const start = Date.now();
      let backAt = null;
      for (;;) {
        const body = await page.locator('.tab-body:visible').first().innerText().catch(() => '');
        const toasts = notifications ? await notifications(page).catch(() => []) : [];
        const said = /(\d+ rows? changed|OK\.)/.test(body) || toasts.some((t) => /(\d+ rows? changed|OK\.)/.test(t));
        if ((await sqlObject()) === 'tacos') backAt ??= Date.now();
        if (said || (backAt && Date.now() - backAt > 2000)) break;
        if (Date.now() - start > 12_000) throw new Error('the UPDATE produced no notification and the grid never returned to tacos');
        await wait(300);
      }
    }
    await waitObject('tacos');

    await say(29);
    await glide(sql().locator('.sql-grid-object'), 0, 30);
    await say(30);
    await hold(1);

    await say(31);
    await at(0.6);
    await sql().getByRole('button', { name: 'CSV', exact: true }).click();
    await sql().locator('a.sql-export').waitFor({ timeout: 15_000 });
    await say(32);
    await glide(sql().getByRole('button', { name: 'JSON', exact: true }), 0, 20);
    await hold(1);

    await say(33);
    await say(34);
    await hold(2);
  } finally {
    watching = false;
    await closer;
  }
};
// Recorded from script.md sha256:ef61c7903323595cf2561a47906ba0022507c62dafd9298af21b9d7f163daa27
