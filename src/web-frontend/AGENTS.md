# React frontend

The root engineering guide applies throughout `src/web-frontend`.

- Run `npm ci`, `npm run lint`, `npm run build` and `npm test` from this directory. The build includes TypeScript checking.
- Keep route components in `src/pages`, shared UI in `src/components` or `src/common/components`, and requests in `src/services/api`. Reuse the configured API client so requests share the session behaviour.
- Use the existing TanStack Query client and query-key conventions for server state. Invalidate related data after mutations and preserve the account-switch isolation in the auth flow.
- Use [the design system](../../docs/design-system.md) and the existing CSS modules. Check the shared sidebar and page headers on desktop and touch layouts.
- For data-driven views, handle loading, empty data, failed requests and stale data independently. Keep optional panels independent of core match details.
- Use Testing Library to test visible behaviour. Prefer accessible names and roles. Test keyboard operation and mobile layout when changing shared controls.
