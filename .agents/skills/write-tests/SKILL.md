---
name: write-tests
description: Select and run focused xgGaffer tests for changed behaviour.
---

# Test a change

- Use existing Django tests for API, database and data-import behaviour. Run them against disposable PostgreSQL and Redis with `backend.settings_test`.
- Use Vitest and Testing Library for frontend state and interaction. Query by role, name or visible text.
- For provider tests, mock the HTTP boundary and use representative payloads. Verify repeat imports, stale or missing data, and a provider failure without replacing the last good rows.
- For session-sensitive changes, check two distinct test accounts and sign-out or account switching. Use fabricated test data.
- For a regression that existing tests miss, reproduce it with the narrowest useful test, then verify it passes with the fix. Report exact commands and any unavailable coverage.
