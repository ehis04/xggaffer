---
name: create-issue
description: Draft or create a GitHub issue for a specific xgGaffer outcome.
---

# Write an issue

1. Check for existing issues with `gh issue list --state all --search` and a short description.
2. Use the [bug report](../../../.github/ISSUE_TEMPLATE/bug_report.md) or [feature request](../../../.github/ISSUE_TEMPLATE/feature_request.md) template. Link relevant code, a reproducible scenario and observable acceptance criteria.
3. For football issues, include the route, competition, season, data source and freshness where known. Redact credentials and personal data.
4. Use the repository's Conventional Commit title style. Select existing GitHub labels only after verifying they apply.
5. Use `gh issue create --body-file` if authorised to publish. Include the link in the handoff.
