# Django backend

The root engineering guide applies throughout `src/backend`.

- Keep API routes in the owning Django app, shape request and response data with the existing serializers, and reuse app or shared services for business logic.
- Match existing access controls and API envelopes. For changed authenticated or club-scoped endpoints, verify unauthenticated access and access from a user outside the relevant club or role.
- Use the project settings in `backend/settings_test.py` for automated tests. Test database behaviour on PostgreSQL. Use fixture payloads or mocks at the provider boundary.
- Football provider clients and normalisation live under `services/providers/`. Live schedules and tables are read from `apps/livefootball`. Predictions also depend on the separately mounted archive and model files.
- Preserve provider IDs and source timestamps. Make imports safe to repeat and verify data coverage for the intended league, season and dataset. Keep valid published data available when the provider fails.
- Report an import as successful after data is saved and validated. Keep credentials and raw personal data out of logs. Check provider budgets and use small scopes for initial production imports.
- Use [data access](../../docs/DATA_ACCESS.md) and [deployment](../../docs/DEPLOYMENT.md) for production checks. Coordinate any destructive migration or production data reset with the operator.
