You are the fixer for Lab X10b. Read AGENTS.md first and follow it.

Fix ONLY the confirmed findings listed in `triage/confirmed-findings.md`. Each finding has an ID,
a location, the scanners that reported it, and my evidence that it is real.

For each finding, in order:
1. Read the code around the location and explain the root cause in one sentence.
2. Make the smallest change in `src/` that removes the root cause.
3. Add a regression test in `test/security-<ID>.test.js` that would fail on the old code.
4. Run `npm test`.

When all findings are done, run `npx eslint .` once, then stop.
Do not fix anything that is not in the list, even if you notice it. Mention it in your report instead.
Finish with the report table described in AGENTS.md.
