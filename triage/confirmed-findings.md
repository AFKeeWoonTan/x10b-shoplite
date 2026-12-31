# Confirmed findings (input for the AI fixer)

Fill this in during Part E. List ONLY findings you have verified yourself (at most 4 for the lab).
The fixer reads this file, so keep it factual.

| ID | Location | Reported by | Vulnerability (CWE) | My evidence it is real |
|---|---|---|---|---|
| F? | `src/app.js:NN` | e.g. ESLint + CodeQL | e.g. OS command injection (CWE-78) | e.g. `curl '.../api/ping?host=127.0.0.1;id'` printed the output of `id` |
