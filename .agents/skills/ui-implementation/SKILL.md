---
name: ui-implementation
description: Build or refine xgGaffer screens using shared styling and accessible controls.
---

# Implement a UI change

1. Read the [design system](../../../docs/design-system.md), then inspect the nearest matching page, shared components and API states.
2. Reuse the shared accent, text and surface tokens. Use semantic navigation links and buttons with a clear purpose and a visible focus state.
3. Handle loading, empty data, API errors and stale data separately. Let supported match details render alongside any unavailable enrichment.
4. Verify keyboard navigation and a narrow touch viewport alongside desktop. Check readable contrast, responsive table overflow and descriptive errors.
5. Run affected frontend tests and the build. Include screenshots for review if they help show the change.
