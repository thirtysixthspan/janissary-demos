## Setup

Voice: Vector - Technical Explainer

The chosen voice is Vector - Technical Explainer (ElevenLabs id `E8f8Zp0iARTamRzjNG4H`).

Seed the scratch project at `./temp/demo-app/` by cloning `https://github.com/thirtysixthspan/janissary-tacos.git` there. Leave the clone's `origin` pointing at that GitHub URL: workspace clones and the remote host's project root both settle from `origin`, and the remote host can clone that URL.

OpenCode, Claude Code, and Codex must all be signed in and have usage left. Port `5173` must be free for the site's dev server. No browser port in the range `32512` to `32767` may already be in use.

The recording already runs inside a sandbox, and a nested sandbox profile cannot be applied, so write `{ "sandboxWorkspaces": false }` to `.janissary/config.json` in the scratch project before the app starts. Copy the main checkout's `.janissary/claude-token` into the scratch project's `.janissary/` so Claude's token forwards to the remote host. Start the app with `CODEX_HOME` set to the user's own Codex directory so Codex is signed in, with `OPENCODE_API_KEY` in its environment so OpenCode is signed in, and with `CLAUDE_CODE_OAUTH_TOKEN` from the main checkout's `.janissary/claude-token` in its environment so Claude Code is signed in even though the app runs under a scratch `HOME`. Never print any of these values.

Write `.janissary/known-models.json` in the scratch project: copy the app's own `known-models.json` at the project root, add `{ "id": "opencode-go/muse-ember-1.1" }` to its `opencode` list and `{ "id": "claude-sonnet-5-6" }` to its `claude` list, keeping everything else as copied. A project catalog replaces the bundled one, so it must carry the whole list plus these models, or the harness commands in the Demo are refused as unknown models.

For the remote scene, `thecandykingdom` must be a reachable SSH host that accepts key sign-in with no password or passphrase prompt, has `janus` and `claude` on its `PATH` in an interactive shell, and holds a clone of `https://github.com/thirtysixthspan/janissary-tacos.git` with its `origin` remote. No clone at the host's home root is needed first: the launch offers to clone the GitHub URL into `~/janissary-tacos` there, and the driver answers `y`.

## Demo

Start on the `janus` shell tab with the file navigator docked in the left sidebar, showing the taco site's files. Take no action until the first line has been spoken. Then type `harness codex` into the command bar and press Enter.

> This is Janissary, and this is a small taco site, open in the file navigator. We want several harnesses working on it at the same time, each in a tab of its own. Type `harness` and a tool's name to open one: give Codex the first job, adding a barbacoa taco to the menu — and generating its photo.

[hold 2s]

Wait for Codex to finish starting. As the next line speaks of typing into the harness tab, type this task into its tab, and press Enter near the line's end: `Generate a photo of a barbacoa taco and save it at /tacos/barbacoa.jpg first — do not copy an existing photo. Then add a Barbacoa taco to src/tacos.ts: $5.25, id barbacoa, image /tacos/barbacoa.jpg, alt text describing slow-braised beef with onion, cilantro and salsa verde, and update src/tacos.test.ts to match.` Leave it working there.

> The harness takes over the whole tab, with no command bar of its own. Everything you type goes to it, just as it would in a terminal.

[hold 2s]

Hover the workspace flag in its metadata row so its tooltip shows. Click the **➕** button on the tab to open a shell in the same workspace, and leave that shell tab in front for a moment.

> Codex is not working in your checkout. By default it starts in a workspace: a fresh, throwaway copy of your project, cloned just for that harness. The plus button opens a shell in that same copy, so the shell tab shares the harness's workspace. What the harness edits there is what the shell can serve. Uncommitted work in the copy is deleted with it, so commit it back to the project to keep it.

[hold 2s]

In the sibling shell tab, run `npm install` and then `npm run dev`, and leave the dev server running — Codex is working in that same copy meanwhile, but has not finished. Switch back to the `janus` tab. As the next line starts, type `open http://localhost:5173` into the command bar, and press Enter a few seconds into the line. Leave the web tab in front, scrolled down to the list of tacos — barbacoa is not in the list yet.

> You can open the page it serves right here. Type `open` and its address, and the site appears in a tab of its own. That is the menu as it stands, before Codex's update lands.

[hold 3s]

Wait for the site's menu to show in the web tab.

Leave the first harness working. Switch back to the `janus` tab. During this line, type `harness claude on thecandykingdom` into the command bar, and press Enter as the next line starts.

> A harness can run on another machine. Add `on` and a host name, and a new tab opens the SSH session right there — here, Claude Code on another Mac.

[hold 2s]

Wait for the harness to appear in the remote tab, with the host chip at the left of its metadata row. If the tab asks to clone this project, answer `y`. Press Enter through any first-run screens until its prompt is ready, then type this task into its tab as the next line starts, and press Enter midway through that line: `Add a five-star review from Priya to src/reviews.ts: "Booked a flight back to Austin for the el suplex alone." Update any test that counts the sample reviews to match.` Leave it working there.

> Sign in by typing into that tab, and the harness runs in a workspace on that host, with your tokens forwarded to it. It carries on while you work somewhere else.

Switch back to the `janus` tab, leaving the harnesses working. During this line, type `harness` on its own into the command bar, and press Enter as the next line starts.

> And a tab here for OpenCode, with a third job: raise the cart's quantity limit. You do not have to type the command out: type `harness` on its own, and a dialog lets you pick the harness, the model, and the effort level.

The New harness dialog is open, with the other harness tabs visible in the strip behind it. Select **OpenCode** in the Harness dropdown, type `opencode-go/muse-ember-1.1` in the Model field, and click **Create** as the next line starts.

> Now three harnesses are improving the same site at once, two here and one on another machine, each in its own workspace clone, each in its own interface. They keep working while you move between them, and each tab is exactly as you left it.

[hold 2s]

Wait for OpenCode to finish starting, then type this task into its tab during the previous line, and press Enter near that line's end: `Raise maxQuantity in src/cart.ts from 10 to 12. Update src/cart.test.ts where it assumes the old limit.`

> The same choices are command line flags too, such as `--model` and `--effort`, translated for whichever harness you picked.

Switch to the `codex` tab.

> The copy is also sandboxed, which means the operating system fences the harness in. Inside the fence it can build, test, and commit as usual. Outside it, it cannot write to the rest of your home directory, read your SSH keys, or reach your cloud credentials. Add `--no-workspace` when you want it in your real checkout instead.

As the next line starts, switch to the web tab (`localhost`) at its first words, still scrolled to the tacos list. Time-lapse the wait while Codex finishes its menu task, about 20 seconds of video, with the web tab in front.

> When Codex finishes, switch back to the web tab: the menu now includes a barbacoa taco, at five twenty-five. The shell tab kept serving the same workspace the harness edited, so the page updates right here.

[hold 2s]

Switch to the `janus` tab while the harnesses are still on screen, then type nothing for the next line. The strip shows all the harness tabs.

> You do not need to watch the harnesses work. Their dots blink in the tab strip while they run, and a flag appears when one finishes and has something for you.

[hold 2s]

Wait for all three harnesses to finish: their dots settle and flags appear in the strip. Switch to the `codex` tab and leave its completed work in front for a moment. Switch to the `claude` tab and leave its completed work in front for a moment. Switch to the `opencode` tab and leave its completed work in front for a moment. Switch back to the `janus` tab.

> Come back to each tab in turn: Codex's new taco, Claude's review on the other machine, OpenCode's raised cart limit — each finished in its own workspace, and none of your checkout touched.

[hold 2s]

Type `notifications right` in the command bar to dock the notifications feed in the right sidebar, and show an auto-approve notification from the earlier scenes if one is there. Close the notifications tab as this line ends.

> Permission prompts are approved automatically, one at a time, and each approval is recorded in your notifications. Add `--no-auto-approve` if you would rather answer them yourself.

On the `janus` tab, type `close claude` as the next line starts, then close the `codex` and `opencode` tabs the same way, one at a time. Some may already have finished their tasks.

> When you are done, close the tabs. Everything each harness started stops with it.

[hold 2s]

Type `play codex` in the command bar during the hold, and press Enter as the next line starts. Let the recording play for at least ten seconds.

> The tabs are gone, but the sessions were recorded. You can play one back whenever you want to see what a harness did.

[hold 3s]

## Cleanup

Terminate the remote session on `thecandykingdom` if a failed take left it parked, so its workspace is removed from that host. Everything else, including the dev server and the workspace clones, lives only inside the scratch project.
