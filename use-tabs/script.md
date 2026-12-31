# Tabs

## Setup

This demo is the video for the Tabs page of the documentation. It is one continuous tour, and its parts follow the order of the subsections on that page. The taco truck site is only there to give the tabs something to show. Nothing is edited, committed or pushed, so there is no cleanup.

Seed the scratch working directory in this order, before the app starts:

1. Clone `https://github.com/thirtysixthspan/janissary-tacos.git` into the scratch working directory, so that directory is the clone and `origin` is the GitHub repository.
2. Run `git checkout --detach cec627d`.
3. Audit the lockfile, then run `npm install --ignore-scripts`.
4. Write `{ "sandboxWorkspaces": false, "syncPaths": [] }` to `.janissary/config.json`. The recording already runs inside a sandbox, and an empty `syncPaths` keeps files opened here from syncing to GitHub.
5. Write `["bilal"]` to `.janissary/agent-names.json`, so the unnamed shell is called `bilal` in every take, as the narration says.
6. Write `export default { server: { watch: { ignored: ['**/.janissary/**'] } } }` to `vite.config.js`. Without it, the site's server notices the copy of the project made for OpenCode, clears its screen and prints a reload line in the bilal tab.

OpenCode signs in through `OPENCODE_API_KEY`, which Janissary sets in workspaced tabs. Start the app with that variable in its environment, and never print it. If it isn't set, stop before starting the app and say so. Port 5173 must be free.

The demo starts with only the janus tab open. The notifications tab isn't part of it. If that tab appears, close it straight away with its close button.

## Demo

Show the janus tab and do nothing until this passage has finished.

> Everything in Janissary lives in a tab. You start with this one, called janus, and type commands in the bar at the bottom to open more.

In the janus tab, run `shell --no-workspace`. In the new tab, which is named bilal, run `npm run dev` and wait for the local address.

> A tab can be a shell, with its own terminal and history. This one is running a website.

Return to the janus tab and run `harness opencode --model opencode-go/deepseek-v4.1-flash --no-browser`. Start the passage when the opencode tab opens. When OpenCode shows its `Ask anything` prompt, type `Which tacos are on the menu? Answer with a short list and change nothing.` and press Enter. Don't put the question in the launch command: OpenCode isn't ready for it that early, and the question is lost. As soon as OpenCode has started on it, return to the janus tab.

> A tab can also be a coding agent, like OpenCode.

Run `open public/suplex.webp`, and start the passage when the picture opens. Return to the janus tab and run `edit src/tacos.ts`, then return to it again and run `open http://localhost:5173`, so each tab opens as its phrase is spoken. Wait until the page shows, and stay on it.

> It can be a picture, [hold 1s] a file in the editor, [hold 1s] or a live web page.

Rest the pointer near the dot of the bilal tab without covering it.

> The strip shows what every tab is doing. A blinking dot means a tab is busy, and it keeps working while you do something else.

Wait until the opencode tab shows its flag. Fail the take if OpenCode reports a usage limit or an error, or if the flag hasn't appeared after two minutes. When the tab is opened, it must show a list of tacos that includes Carnitas.

> And a flag means it has something new for you.

[hold 1s]

Click the opencode tab within twenty seconds of the flag appearing, and stay on its answer for three and a half seconds, because the flag clears only after three. Start the passage while the answer is showing, and be on the bilal tab before its name is spoken.

> Every tab has a name. If you don't choose one, Janissary picks it for you, like bilal.

Go to the janus tab and run `shell notes --no-workspace`.

> Or you can name a tab as you open it.

Click the opencode tab. As the voice says to double-click, double-click its label, type `menu helper`, and press Enter.

> An agent starts out named after its tool. Double-click the name to change it to something clearer.

[hold 1s]

Go to the janus tab and rest the pointer just below the colored band along the top of the strip, without covering it.

> The band of color along the top shows a tab's group. A new tab joins the group of the tab that opened it, so these are all together.

In the janus tab, run `shell styles in group site --no-workspace`.

> You can start a new group as you open a tab. This one is called site, and it gets its own color.

In the styles tab, run `open public/luchador.webp`.

> A picture opened from here joins the site group too.

[hold 1s]

Go to the janus tab and run `tab group notes site`. Then drag the notes tab to the front of the site group, slowly enough to see the other tabs move aside.

> You can move a tab into a group at any time, and drag tabs to reorder them inside it.

[hold 1s]

Go to the janus tab. Press Ctrl+G as the voice says it, type `opencode` slowly, and keep `menu helper` listed as the match until the voice has explained the old name. Then press Enter.

> With a lot of tabs open, press Control G and type a name to jump to it. A renamed tab still answers to its old name.

[hold 1s]

Press Shift and the left arrow, wait about a second, then press Shift and the right arrow to come back to the menu helper tab.

> Or hold Shift and press an arrow key to step through them in order.

[hold 1s]

Click the localhost tab, then the menu helper tab. Click **Split** at the right of the menu helper tab's header. It moves to the right pane, and the web page stays on the left.

> Split the window to see two tabs side by side.

[hold 2s]

Click **Split** in the same header again, so the panes join back into one strip.

> Click Split again to bring them back together.

Go to the janus tab and click **Open file navigator here** in its header as the voice names it. Then press Shift and the right arrow twice, about a second apart, so the center changes while the navigator stays.

> Some tabs can sit at the side, like the file navigator. It stays in view as you move between the others.

[hold 1s]

Click the bilal tab, so the running server is in view.

> When you're done with a tab, close it. Whatever it was running stops too, like the website's server here.

Close the bilal tab with the × on its label, as the passage says what stops.

[hold 1s]

> The rest of your tabs stay just as you arranged them.

[hold 2s]
