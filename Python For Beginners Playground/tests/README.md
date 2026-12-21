# Testing the playground

Run the checks from the parent project folder. Follow the [setup instructions](../QA-REPORT.md) to install Playwright and Chromium and start the local server.

- `verify.cjs` checks every exercise, feedback, quiz scores and responsive layouts.
- `offline.cjs` checks the standalone HTML with networking disabled.
- `controls.cjs` exercises touch controls and fallback graphics.
- `smoke.cjs` captures desktop and phone-sized views.
