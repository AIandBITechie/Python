# Python Playground review report

**Status** Pre-release tests of the course and offline builds. Public deployment is separate from these results.

| Build | Passed | Failed | Browser console errors |
|---|---:|---:|---:|
| Local website | 377 | 0 | 0 |
| Single HTML file with networking disabled | 377 | 0 | 0 |

The two builds ran the same checks. The results are in `qa.json` and `qa-offline.json`. Additional checks below are separate from those totals.

## What the main suite covered

- All 30 lesson starters and solutions, expected output, completion checks, hints, solution loading, changing lessons and trace highlights.
- Eight challenge starters and solutions, including three cases per challenge. The 12-question quiz was checked with unanswered questions, a perfect score, one incorrect answer and reset.
- Typed input, keyboard execution, code reset and cancellation, clearing output, sample file downloads, script downloads, progress export, search, theme switching and saved progress on reload.
- Failure handling for missing input, syntax errors, unknown names, division by zero, excessive output, loops, manual stop and recovery on the next run. A line of markup printed as text.
- Three-dimensional scene initialization, rotation controls, enlarged editor and visualizer, step inspection, backward and forward movement.
- Widths of 320, 390, 768, 1024, 1280 and 1680 CSS pixels. At each width the first and last lesson, playground, last challenge, quiz, reference and progress screens passed the checks for page overflow and clipping of key controls. Mobile lesson navigation passed.
- An earlier run found that a tracing warning could interfere with the list comprehension result. The fix keeps diagnostic text separate from the output being graded. Both final runs passed that lesson.

## Additional checks

- **Offline playback** A fresh browser with the network disabled loaded the standalone file, displayed a WebGL canvas and ran Python 3.12.7. An edited loop printed 6, 16 and 18. The test paused, advanced, rewound, scrubbed, inspected the total at a particular step, changed speed, checked the last value and reran the saved draft after reloading. The browser recorded no external HTTP requests during this test.
- **Touch and graphics fallback** A 390-pixel Chromium viewport with touch enabled and WebGL disabled displayed the fallback illustration. All seven examples produced their expected output and the final line appeared in the speech bubble. Copy feedback, the credits page, eight bundled license links, chapter selection, previous lesson and Escape all passed.
- **Visual review** Desktop and mobile screenshots were inspected, including the running-totals example. A compact illustration replaces the 3D model without WebGL.

## Reproduce

The app needs no build service. For development tests use a recent Node.js installation, Playwright with Chromium and the local server in the README. The tests use isolated browser contexts. If using a separate browser executable, set the BROWSER_EXE environment variable to its absolute path.

```sh
npm install --no-save playwright
npx playwright install chromium
node portable.cjs
npm test
node tests/verify.cjs --offline
node tests/offline.cjs
node tests/controls.cjs
node tests/smoke.cjs
```

## Scope

This pass used Chromium with software rendering for 3D and emulated screen sizes. Physical phones, Safari, Firefox, public hosting and social previews have not been verified. External destinations require internet access. The results cover the included curriculum and selected custom scripts. They do not establish compatibility with every Python program, library or device. Grading is practice feedback. It does not evaluate every possible solution.
