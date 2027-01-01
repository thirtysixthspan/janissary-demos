## Setup

Seed the scratch project at `./temp/demo-app/` by cloning `https://github.com/thirtysixthspan/janissary-tacos.git` there. Copy the seed file `data/hello.html` into the clone's root and commit it there. Leave the clone's `origin` pointing at that GitHub URL: workspace clones and the remote host's project root both settle from `origin`, and the remote host can clone that URL. The driver copies `hello.html` from the scratch root into OpenCode's workspace clone before the browser scene, so the page the agent opens is in the clone it serves.

OpenCode, Claude Code, and Codex must all be signed in and have usage left. Port `4317` must be free for the browser scene. No browser port in the range `32512` to `32767` may already be in use.

The recording already runs inside a sandbox, and a nested sandbox profile cannot be applied, so write `{ "sandboxWorkspaces": false }` to `.janissary/config.json` in the scratch project before the app starts. Start the app with `CODEX_HOME` set to the user's own Codex directory so Codex is signed in, with `OPENCODE_API_KEY` in its environment so OpenCode is signed in, and with `CLAUDE_CODE_OAUTH_TOKEN` from the main checkout's `.janissary/claude-token` in its environment so Claude Code is signed in even though the app runs under a scratch `HOME`. Never print any of these values.

Write `.janissary/known-models.json` in the scratch project: copy the app's own `known-models.json` at the project root, add `{ "id": "opencode-go/muse-ember-1.1" }` to its `opencode` list and `{ "id": "claude-sonnet-5-6" }` to its `claude` list, keeping everything else as copied. A project catalog replaces the bundled one, so it must carry the whole list plus these models, or the harness commands in the Demo are refused as unknown models.

For the remote scene, `thecandykingdom` must be a reachable SSH host that accepts key sign-in with no password or passphrase prompt, has `janus` on its `PATH`, and holds a clone of `https://github.com/thirtysixthspan/janissary-tacos.git` with its `origin` remote. No clone at the host's home root is needed first: the launch offers to clone the GitHub URL into `~/janissary-tacos` there, and the driver answers `y`.

## Demo

Start on the `janus` shell tab. Type `harness opencode --model opencode-go/muse-ember-1.1` into the command bar during the line before, and press Enter as this line starts.

> This is Janissary. Type `harness` and the name of a tool, and a coding agent opens in a tab of its own. Give OpenCode a job on the taco site: add a cochinita pibil taco to the menu.

[hold 2s]

Wait for the agent to finish starting, then type this task into the agent's tab during the hold, and press Enter as the next line starts: `Add a Cochinita Pibil taco to src/tacos.ts: $4.50, id cochinita-pibil, image /tacos/cochinita-pibil.webp, alt text describing achiote pork with pickled onion and cilantro. Copy an existing taco photo to that path as a placeholder, and update src/tacos.test.ts to match.`

> The agent takes over the whole tab, with no command bar of its own. Everything you type goes to it, just as it would in a terminal. Name a tab with `as`, or hand an agent its first task with `with`.

[hold 2s]

Leave the first agent working. Switch back to the `janus` tab. During this line, type `harness claude --model claude-sonnet-5-6` into the command bar, and press Enter as the next line starts.

> While it works, open Claude Code in a second tab, and give it a different job: add a customer review to the site.

[hold 2s]

Wait for Claude Code to finish starting, pressing Enter through any first-run screens until its prompt is ready, then type this task into its tab during the hold, and press Enter as the next line starts: `Add a five-star review from Priya to src/reviews.ts: "Booked a flight back to Austin for the el suplex alone." Update any test that counts the sample reviews to match.`

> Each agent works in its own tab, in its own interface, on its own copy of the project.

[hold 2s]

Leave the second agent working. Switch back to the `janus` tab. During this line, type `harness codex` into the command bar, and press Enter as the next line starts.

> And a third tab for Codex, with a third job: raise the cart's quantity limit.

[hold 2s]

Wait for Codex to finish starting, then type this task into its tab during the hold, and press Enter as the next line starts: `Raise maxQuantity in src/cart.ts from 10 to 12. Update src/cart.test.ts where it assumes the old limit.`

> Now three agents are improving the same site at once, in three tabs, each in its own workspace clone. They keep working while you move between them, and each tab is exactly as you left it.

[hold 3s]

Switch back to the `janus` tab, leaving all three agents working. During this line, type `harness` on its own into the command bar, and press Enter as the next line starts.

> You do not have to type the command out. Type `harness` on its own, and a dialog lets you pick the harness, the model, and the effort level.

The New harness dialog is open, with all three harness tabs visible in the strip behind it. Point at the **Workspace**, **Auto-approve**, **E2E browser**, **MCP server**, **Memory**, and **Auto-resume** toggles. Leave the model field blank so the agent uses its default model.

> The toggles cover the workspace, auto-approving permission prompts, the browser, and resuming after a usage limit. Leave the model blank to use the agent's own default.

Click **Cancel** as the next line starts.

> The same choices are command line flags too, such as `--model` and `--effort`, translated for whichever harness you picked.

Switch to the `opencode` tab. Hover the workspace flag in its metadata row so its tooltip shows. Click the **➕** button on the tab to open a shell in the same workspace, and leave that shell tab in front for a moment.

> OpenCode is not working in your checkout. By default it starts in a workspace: a fresh, throwaway copy of your project, cloned just for that agent. What it tries stays in the copy, and the copy is deleted when its last tab closes.

[hold 2s]

Before serving, copy `hello.html` from the scratch project root into this workspace clone's root. In the sibling shell tab, run `python3 -m http.server 4317` and leave the command running. Switch to the `opencode` tab during this line.

> The copy is also sandboxed, which means the operating system fences the agent in. Inside the fence it can build, test, and commit as usual. Outside it, it cannot write to the rest of your home directory, read your SSH keys, or reach your cloud credentials. The plus button on its tab opens a shell in the same clone. Add `--no-workspace` when you want it in your real checkout instead.

Time-lapse the wait while OpenCode finishes its menu task, about 20 seconds of video. Back on the `opencode` tab, type this question during the line before, and press Enter as this line starts: `Open http://127.0.0.1:4317/hello.html in your browser and tell me the heading, and nothing else.`

> An agent in a workspace cannot start a browser itself, so Janissary gives it one. Watch the globe flag in the tab as the agent connects to it.

[hold 3s]

Wait for the agent to answer with the heading. Switch to the `janus` shell tab while the agents are still on screen, then type nothing for the next line. The strip shows all three agent tabs.

> You do not need to watch the agents work. Their dots blink in the tab strip while they run, and a flag appears when one finishes and has something for you.

[hold 2s]

Open the notifications tab from the command bar, and show the auto-approve notification from the browser scene if one is there. Close the notifications tab as this line ends.

> Permission prompts are approved automatically, one at a time, and each approval is recorded in your notifications. Add `--no-auto-approve` if you would rather answer them yourself.

Switch to the `janus` tab. During this line, type `harness opencode as build on thecandykingdom` into the command bar, and press Enter as the next line starts. The `as build` label avoids the local agent tabs' names.

> The same agent can run on another machine. Add `on` and a host name, and a new tab opens the SSH session right there.

[hold 2s]

Wait for the harness to appear in the remote tab, with the host chip at the left of its metadata row.

> Sign in by typing into that tab, and the agent runs in a workspace on that host, with your tokens forwarded to it. It carries on while you work somewhere else.

On the `janus` tab, type `close build` as the next line starts, then close the `claude`, `codex`, and `opencode` tabs the same way, one at a time. Some may already have finished their tasks.

> When you are done, close the tabs. Everything each agent started stops with it.

[hold 2s]

Type `play opencode` in the command bar during the hold, and press Enter as the next line starts. Let the recording play for a few seconds.

> The tabs are gone, but the sessions were recorded. You can play one back whenever you want to see what an agent did.

[hold 3s]

## Cleanup

Terminate the remote session on `thecandykingdom` if a failed take left it parked, so its workspace is removed from that host. Everything else, including the web server and the workspace clones, lives only inside the scratch project.
