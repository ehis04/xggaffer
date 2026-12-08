---
name: code-review
description: Review local changes or a pull request against xgGaffer requirements.
---

# Review a change

- Read the diff against its base, the affected call paths and existing tests. Verify confirmed findings with file and line references and a scenario showing impact.
- Check permissions, session changes, API response compatibility, migrations, timezones and duplicate identities where relevant.
- For imports, verify provider request accounting, safe retries, per-league and per-season coverage, stable match identifiers and last-good data after failure.
- For UI, verify accessible controls and loading, error, empty and stale states. Check that optional data failures leave core match details visible.
- Lead with blocking findings. Disclose test or environment limits. Publish a GitHub review only when authorised.
