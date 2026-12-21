# Python For Beginners Playground

**Mohith Reddy · Data Analytics Hub**  
A hands-on introduction to Python for people who have never written code.

## Try it in two minutes

[Start lesson 1](https://aiandbitechie.github.io/Python/) in a modern browser. No installation or account is needed. To work offline, build the standalone file as described below and open it in Chrome. Links to the newsletter, portfolio and external documentation need internet access.

1. In **Hello, Python!**, press **Run code**. The robot displays what Python prints. Edit the message to say `Hello, world!` and run it again. The checkpoint turns green.
2. Search for **Running totals**. Predict how much the three prices will add up to. Run the code and pause the replay.
3. Use the step buttons. Each time Python executes `total += price`, the total changes. Look for 4, 6 and 7. Click the **Line** label to see the values in that step.
4. Move `print(total)` into the loop by adding four spaces before it. Run again. Why are there now three lines of output? Reset the example and try the practice task.
5. Open **Playground** for a blank script or one of seven examples. In **Challenges**, solve a task with three test cases or take the quiz. Use **Reference** to find syntax and jump back to a lesson.

![Running totals in the visualizer](dist/preview.png)

## What to learn

| Lessons | Practice |
|---|---|
| 1–5 | Display a message, save a value, calculate a result, format text and read input. |
| 6–10 | Compare values, choose between branches and handle missing data. |
| 11–15 | Index, slice and update lists. Try tuples, sets and dictionaries. |
| 16–20 | Repeat a step with for and while, track a running total and control a loop. |
| 21–25 | Write functions, use defaults and local variables, build lists and sort by a key. |
| 26–30 | Import a module, catch errors, read a file, create an object and summarize orders from a CSV file. |

The shop and all orders are fictional. Open **Sample data** in Playground to download the same three orders available to your programs as `orders.csv`. In lesson 30, decide which orders count as paid before you add their amounts.

## Controls and privacy

- Use **Run code** or **Command + Enter** on a Mac and **Ctrl + Enter** on Windows. Use **Input** for one value per line before running a script that uses `input()`. Use Tab to indent and Escape to leave the editor.
- The line highlight and value blocks reflect a recorded execution. Pause and step through the trace or change the playback speed. A single statement can run several times. A loop can revisit its header. The console shows the full result while the visualizer replays individual steps.
- The visualizer shows up to three variable blocks. The line inspector lists up to ten values. To stay readable, long values are shortened. Traces over 75 steps keep the opening steps and a final snapshot. Long runs and reduced-motion settings start at the last step. Use Play to watch from the start.
- Code, input, completion and quiz scores stay in this browser. The **My progress** page can export a progress summary or clear drafts and progress separately. Download scripts individually to keep your work. Browser storage can be cleared or unavailable. Moving the offline file or switching to a hosted site may start a new progress history.
- Practice with your own code and fictional data. Avoid secrets and unfamiliar scripts. A web worker keeps the page responsive but does not isolate malicious code from every browser capability. Each run starts with fresh variables and files. The app limits execution to five seconds, 12,000 captured output characters and 500,000 traced events. It has no package installer. Some standard library features depend on the browser.
- Lesson checks look for expected output and relevant syntax. Other valid approaches can miss the syntax check. Challenge cases and quiz scores are for practice, not certification.

## Run the source project locally

With Python 3 installed, open a terminal in this folder and run

```sh
python3 preview.py
```

Visit [the local playground](http://127.0.0.1:8791/). Press Ctrl+C to stop the local server. If 8791 is in use, choose another port with `python3 preview.py 8792`. The browser tests expect port 8791.

The website files in **dist/** work on a static web server. Keep all files together, including vendor assets and .nojekyll. Use the server for this folder because browsers restrict direct opening of module and worker files. For a single offline copy, run `node portable.cjs` in the source folder. This builds Python-Playground.html from the same lessons and runtime.

## Project map

- **dist/course.js** holds lessons, examples, tests, quiz explanations and teaching tips.
- **dist/app.js** and **dist/style.css** handle navigation, progress, editing, feedback, playback and responsive layouts.
- **dist/runtime.js** starts a new worker for each run and enforces the time limit. **dist/worker.js** loads the bundled Python runtime. **dist/trace.py** records completed lines, captures output and checks solutions.
- **dist/scene.js** draws the robot and value blocks with Three.js. A simpler illustration and text appear when WebGL is unavailable.
- **dist/credits.html** and **dist/vendor/** contain dependency credits and license notices. The website has no external runtime dependency or tracking service.
- **QA-REPORT.md** explains the test coverage. **tests/** contains repeatable checks.
