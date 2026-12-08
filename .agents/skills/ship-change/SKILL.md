---
name: ship-change
description: Verify and integrate a completed xgGaffer change.
---

# Ship a change

1. Confirm the task and target revision. Branch from the current `Development` using the root guide. Preserve existing work in a separate checkout if needed.
2. Stage completed logical changes by path. Review `git diff --cached` and verify tests or other relevant checks. Use titles such as `feat: implemented match lookup`.
3. Review the diff against `Development`. Flag deployment settings, migrations, data refreshes and breaking API changes in the handoff.
4. Push authorised feature branches and integrate with a PR targeting `Development` or an authorised fast-forward. Draft the PR from the repository template if a PR is requested. Apply the [review guide](../code-review/SKILL.md) before integration.
5. Verify the intended remote ref after pushing. For an authorised release, verify HTTP readiness, any changed data pipeline and the affected user flow separately.
