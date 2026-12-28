# Work an issue on a taco truck site

## Setup

This demo runs on the public `thirtysixthspan/janissary-tacos` repository, at commit `0bb6be8`, the last one before the daily special. It pushes a `todays-special` branch and opens one pull request against that branch, unmerged. The Cleanup section removes both after the recording. It never changes `master` on GitHub. If `todays-special` already exists there, or a pull request is open, stop before starting the app and say so. Don't delete or close anything then, because it isn't from this take.

Seed the scratch working directory in this order, before the app starts:

1. Clone `https://github.com/thirtysixthspan/janissary-tacos.git` into the scratch working directory, so that directory is the clone and `origin` is the GitHub repository.
2. Run `git checkout --detach 0bb6be8`. Don't create a branch, because the demo does that.
3. In `product/backlog/issues.md`, remove the one item under `ready`, which starts "add a today's special section", and the blank line after it. Commit that locally as `chore: set the demo starting point`, and don't push it.
4. Audit the lockfile, then run `npm install --ignore-scripts`.
5. Write `{ "sandboxWorkspaces": false, "syncPaths": [] }` to `.janissary/config.json`. The recording already runs inside a sandbox, and an empty `syncPaths` stops a saved backlog file from being committed straight to GitHub.

Give the scratch home a `.gitconfig` with the user's own git name and email, so the commits made during the demo carry them. In the clone, set the credential helper to `gh auth git-credential`, so the navigator can push.

Start the app with `CODEX_HOME` set to the user's own Codex directory, so Codex is signed in without copying a login. Port 5173 must be free.

GitHub refuses to be shown inside another page. Janissary's own browser lifts that, but the recording browser doesn't, so the driver removes the `X-Frame-Options` and `Content-Security-Policy` headers from page loads on `github.com` and `viewscreen.githubusercontent.com`.

Before the first passage, while nothing is in the video yet, the driver sets the screen up from the janus tab. It clicks **Open file navigator here** in the tab's header, which docks the navigator on the left, then moves the pointer off the header buttons. The navigator stays open for the whole demo.

The notifications tab isn't part of this demo. Janissary docks it by itself when several notifications arrive close together, so whenever it appears, the driver closes it straight away with the tab's close button.

The navigator must show `HEAD` beside the project path at this point. If it shows `master`, fail the take before opening any file. A file opened from a navigator showing `master` syncs to GitHub, so saving it would commit straight to the public `master`. The navigator doesn't notice a new branch by itself, so the demo clicks **Open file navigator here** again after creating one.

## Demo

Show the janus tab and do nothing until this passage has finished.

> This is Janissary, an agentic working environment that supports your work with agents. Today we will add a daily special to the website of JT's, a taco truck in Austin, going from an idea to a pull request.

[hold 1s]

In the janus tab, run `git switch -c todays-special`. Then click **Open file navigator here** in the header, and check that the navigator now shows `todays-special`.

> We start with a new branch.

Run `shell server --no-workspace`. In that tab, run `npm run dev` and wait for the local address.

> Then a second shell runs the development server.

Return to the janus tab and run `open http://localhost:5173`. Wait until the page shows.

> The site opens in a tab of its own. [hold 1s] There's a menu of tacos, [hold 2s] drinks and desserts, [hold 2s] then directions to the truck, and reviews. [hold 1s] What's missing is a daily special.

Scroll while this passage plays, starting as it begins. Move smoothly down the page so each part is in view as it's named, then return to the top for the last sentence.

[hold 1s]

In the file navigator on the left, open `product`, then `backlog`, then double-click `issues.md`.

> Work starts in the backlog, which is a Markdown file in the project. The file navigator opens it in the editor.

Click at the end of `## ready` and add a blank line, ready to type.

> We'll ask for a daily special, and describe it the way we'd tell a teammate. [hold 5s] It's a lucha libre taco, with a picture of the taco, [hold 5s] and an excited wrestler who praises it in Spanish. [hold 6s] That's all the detail the agent will get.

Start typing as this passage begins, so the typing and the narration overlap. Type the item below exactly as written, one key at a time at a quick human's pace, about ten characters a second, with small uneven gaps and a slightly longer pause after each sentence. Send it a few words at a time, because the recorder slows down separate keystrokes. Don't paste it or insert it all at once. Save once it's typed, and move on when both the typing and the narration have finished.

`* add a today's special section above the menu and include a special lucha libre wrestler themed taco. include an image of the taco and an image of a lucha libre animated wrestler character who looks excited to eat a taco and says he likes the taco in Spanish slang expression inside a speach bubble.`

In the file navigator, click **Commit changes to origin**, enter `sync: issues.md` as the message, and press Enter. Wait until the button shows the commit landed.

> The navigator commits the new item and pushes our branch, so an agent can pick it up.

In the janus tab, run this as one command:

`harness codex --model gpt-6.2-sol --effort high --no-browser with Execute ./ai/tasks/work-an-issue.md. The project has no copy, so use the one under the directory in the janissary environment variable. Use the todays-special branch wherever the task says master: switch to it before you read the backlog, and start your own branch from it. When the work is done, open a pull request with todays-special as its base, but do not merge it. Leave it open for my review.`

> Now we launch Codex in its own workspace, with GPT 6.2 Sol at high effort. It runs the work an issue task, and we've told it to open a pull request against our branch, but leave the merge to us.

Time-lapse the Codex run to 25 seconds. It is over when a pull request into `todays-special` is open on GitHub and Codex has printed its closing report and gone idle. Fail the take if Codex reports a usage limit, if the pull request gets merged or targets another branch, or if the run hasn't finished after 45 minutes.

> Codex plans the change, makes the pictures, writes the code and tests, and updates the spec. This part is sped up.

Hold on the closing report.

[hold 3s]

In the janus tab, run `open` with the address of the new pull request. Wait until it shows.

> The pull request opens in a tab too. The description says what changed and why, so we know what to look for.

Scroll slowly through the description while this passage plays. Stop before the merge box at the bottom of the page.

[hold 2s]

Click **Files changed** and wait until the changes show.

> Under files changed, we can read the work itself. [hold 2s] The backlog item is removed, now that it's done. [hold 3s] Then come the plan, the pictures, and the code, with its styles and tests.

Scroll slowly through the changed files while this passage plays, starting as it begins. Match the scrolling to what's being named, and finish at the end of the changes.

[hold 2s]

In the janus tab, run `gh pr checkout` with the pull request's number.

> Before we decide, let's see it running. We check out the pull request, and the development server picks up the change.

Open the localhost tab. Scroll to the new special above the menu and stop with the whole section in view.

> And here's today's special, above the menu. One item in the backlog became a pull request, and it's ours to merge.

[hold 3s]

## Cleanup

Setup made sure `todays-special` didn't exist and no pull request was open, so this take created whatever now matches below. Work on `thirtysixthspan/janissary-tacos` only.

1. Find the open pull request whose base is `todays-special`, and note its head branch. Close it without merging.
2. Delete that head branch, which Codex pushed.
3. Delete `todays-special`.

Never delete or change `master` or `menu-checkout-cart`. If the pull request was merged, or anyone else has commented on it or pushed to it, leave it and both branches alone and report them. After a failed take there may be no pull request. Then delete only `todays-special`, and report any other branch that is new since the take began.

Afterwards, check that no pull request is open and that both branches are gone.
