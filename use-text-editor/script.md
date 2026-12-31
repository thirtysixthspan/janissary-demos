# Text Editor

## Setup

This demo is the video for the Text Editor page of the documentation. It is one continuous tour, and its parts follow the order of the sections on that page. Everything happens on a scratch copy of the taco truck site. Nothing is committed or pushed, so there is no cleanup.

Seed the scratch working directory in this order, before the app starts:

1. Clone `https://github.com/thirtysixthspan/janissary-tacos.git` into the scratch working directory, so that directory is the clone.
2. Run `git checkout --detach cec627d`, then `git remote remove origin`, so nothing can be pushed.
3. Copy [specials.md](data/specials.md) and [add-taco.mjs](data/add-taco.mjs) to the top of that directory.
4. Write `{ "sandboxWorkspaces": false, "syncPaths": [] }` to `.janissary/config.json`.
5. Write `{ "ask": { "description": "Answers questions about the project.", "entries": [{ "harness": "opencode", "model": "opencode-go/deepseek-v4.1-flash" }], "commands": [] } }` to `.janissary/roles.json`. The editor's assistant uses this role.

The site itself never runs, so there are no packages to install and no port to free. OpenCode signs in through `OPENCODE_API_KEY`. Start the app with that variable in its environment, and never print it. If it isn't set, stop before starting the app and say so.

The demo starts with only the janus tab open. The notifications tab isn't part of it. If that tab appears, close it straight away with its close button.

Shortcuts are the macOS ones, so Command is the Meta key.

## Demo

Show the janus tab. While this passage is spoken, type `open specials.md` in the command bar and don't press Enter.

> Janissary has its own text editor, so you can work on your files right here.

Press Enter as the passage starts. The formatted file opens.

> The open command shows a file the way it's meant to be read, like this list of specials.

[hold 1s]

Close the specials.md tab with its × and type `edit src/tacos.ts` in the janus tab. Press Enter as the passage starts.

> The edit command opens a file so you can change it. Code is colored, to make it easier to follow.

[hold 1s]

Go to the janus tab and type `edit src/cart.ts:118`. Press Enter as the passage starts. The file opens with the cursor on the line that begins `function save`.

> Add a colon and a line number to go straight to that line.

[hold 1.5s]

Go to the janus tab and rest the pointer near **Open file navigator here** in its header. Click it as the voice names the file navigator, and it docks on the left. Double-click the `src` folder, then double-click `style.css` as the voice says to double-click a file.

> You can also open files from the file navigator, which lists everything in your project. Just double-click one.

[hold 1s]

Click the tacos.ts tab. Click the folder button, **Reveal in file navigator**, as the voice names it. The navigator selects `tacos.ts`.

> Or go the other way. Click the folder button in the editor, and the navigator shows you where that file lives.

[hold 1.5s]

Close the file navigator, and the cart.ts and style.css tabs, with the × on each. Be on the tacos.ts tab.

Drag down the line numbers from line 4 to about line 6, so a few lines are selected, as the voice says to select. Press Command and `/` as it names the shortcut. Press the same keys again as it says to press it again.

> Select some lines and press Command slash to turn them into a comment. Press it again to bring them back.

[hold 0.5s]

The same lines are still selected. Press Command and `]` twice as the voice says to move them across, then Command and `[` twice as it says to move them back.

> With the lines still selected, press Command and the right bracket to indent them, or the left bracket to move them back.

[hold 1s]

Click in the word `cilantro` on line 7 as the voice says to click it. Press Command and `D` as it names the shortcut, then three more times, about half a second apart, so all four on screen are selected. Type `coriander` as it says to type once.

> To change a word that appears more than once, click it and press Command D. Each press adds the next match. Then type once, and they all change together.

[hold 1s]

Press Escape. Press Command and `F` as the voice names the shortcut, and type `birria` slowly. Press the down arrow twice, about a second apart, as it says to move through the matches. After the passage, press Enter to close the list.

> To find a line, press Command F and type a few letters. Move through the matches, and the file follows along.

[hold 1s]

Rest the pointer just below the save button at the right of the tab's header, without covering it. Press Command and `S` as the voice names the shortcut. "Saved" appears in the header and the button dims.

> The save button lights up when there's something to save. Press Command S, and it's done.

[hold 1s]

Go to the janus tab and type `edit todo.md`, a file that doesn't exist. Press Enter as the passage starts. The new file opens with its name selected, so press Enter again to keep the name. Type `# To do`, two line breaks, `Tidy up these files:`, and two more line breaks, starting as the voice says to type. Press Command and `S` as it says to save.

> To start a new file, give the edit command a name that doesn't exist yet. Type whatever you need, and the file is created when you save it.

[hold 1s]

Click **Reveal in file navigator** in the todo.md tab, so the navigator docks on the left. If the `src` folder is closed, double-click it. Click `cart-controls.ts` as the voice says to select, then hold Shift and click `cart-setup.ts`, so three files are selected. Drag them into the editor as it says to drag, slowly enough to follow, and let go below the text.

> To list some files in it, select them in the navigator and drag them into the editor. Their names go in at your cursor, one on each line.

[hold 1.5s]

Press Command and `S`. Close the file navigator and the todo.md tab, and go to the tacos.ts tab.

Click **Split** at the right of the header, so the janus tab is on the left and the file on the right. Type `node add-taco.mjs` in the janus tab. Press Enter as the voice says that a script adds a taco. Quesabirria appears in the file under Birria, and it must be in view.

> The editor keeps up with your other tools, too. Here, a script adds a taco to the menu, and it shows up in the open file by itself.

[hold 2s]

Click **Split** again, so there is one pane. In the janus tab, run `edit specials.md`. Click in the empty last line. Start the passage, and type `> assistant fix the grammar` slowly, starting as the voice says to type.

> You can also ask AI to make an edit. On an empty line, type a greater than sign, the word assistant, and what you want.

Press Enter as soon as the passage ends. Wait until the suggested edit appears, for up to a minute. Fail the take if none does, or if a notification reports an error. Start the passage when it appears.

> The suggestion appears right in the file, with the old text crossed out and the new text below it. Click the thumbs up to accept it.

Click the thumbs up as the voice names it. If there is more than one suggestion, accept each of them.

[hold 1s]

Double-click the name on the tab as the voice says to. Type `grill.md` and press Enter. Then go to the janus tab and run `ls *.md`, so the new name shows in the listing.

> Double-click the name on a tab to change it. That renames the file itself, not just the tab.

[hold 2s]

Go back to the grill.md tab, whose changes aren't saved. Click its × as the passage starts, and rest the pointer near **Save** in the question that appears. Click **Save** as the voice says to choose it.

> If you close a file before saving it, Janissary asks what you want to do. Choose Save, and nothing is lost.

[hold 1s]

Click the tacos.ts tab, so the video ends on the editor.

> So open a file, make your change, and get back to what you were doing.

[hold 2s]
