# ShopLite: ICT2216 Lab X10b starter

A deliberately vulnerable Express API for practising AI-assisted static code analysis.
**Never deploy it.** All data is synthetic.

This app and its scripts were generated with AI (Claude) for ICT2216 and were not taken from an open-source
project. Read them as critically as any other AI-generated code, and tell your instructor if you find a
problem that does not seem to be intended.

```bash
npm ci
npm test        # functional tests
npm start       # http://127.0.0.1:3000
npx eslint .    # deterministic scan
```

| Path | What it is |
|---|---|
| `src/` | The application (the only code you fix) |
| `test/` | Functional tests; add your security regression tests here |
| `.github/workflows/security-scan.yml` | ESLint, CodeQL and AI scanner pipeline |
| `.github/ai-scan/system-prompt.md` | Instructions for the AI scanner |
| `scripts/` | AI scanner, SARIF comparison and policy checks |
| `AGENTS.md`, `CLAUDE.md` | Rules for AI coding agents (Codex and Claude Code) |
| `prompts/fix-prompt.md` | Prompt for the AI fixer |
| `triage/` | Your triage table, confirmed findings and reflection |
| `ai-roles.json` | Which AI scans and which AI fixes (must be different vendors) |

Follow the lab handout `X10b-AI-Static-Code-Analysis.pdf`.
