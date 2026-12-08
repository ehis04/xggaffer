# xgGaffer engineering guide

xgGaffer brings football fixtures, results, predictions, community and club tools into one web app.
Production uses Python 3.11, Django 5.2, Django REST Framework 3.16, Celery 5.6, PostgreSQL 16 and Redis 7. The frontend uses React 19, TypeScript 5.9, Vite 7 and npm. The frontend container currently builds with Node 20.

## Commands

Run the Docker commands from the repository root. Use the local Compose file for development and tests.

| Task | Command |
| --- | --- |
| Start local app | `docker compose -f docker-compose.local.yml up -d --build` |
| Check local configuration | `docker compose -f docker-compose.local.yml config --quiet` |
| Backend tests | `docker compose -f docker-compose.local.yml exec -T backend python manage.py test --settings=backend.settings_test` |
| One backend module | `docker compose -f docker-compose.local.yml exec -T backend python manage.py test apps.livefootball.tests.test_check_football_data --settings=backend.settings_test` |
| Frontend install and checks | From `src/web-frontend`, run `npm ci`, `npm run lint`, `npm run build` and `npm test` as relevant |
| One frontend test file | From `src/web-frontend`, run `npm test -- src/common/components/__tests__/InlineRetry.test.tsx` |

See [deployment](docs/DEPLOYMENT.md) for the Oracle VM and [data access](docs/DATA_ACCESS.md) for the archive and model files. Use test settings with a disposable PostgreSQL database and Redis instance when running Django outside local Compose. Keep live provider calls out of automated tests.

## Repository boundaries

- [Backend guide](src/backend/AGENTS.md) covers Django API contracts, imports, publication and prediction data.
- [Frontend guide](src/web-frontend/AGENTS.md) covers page layout, API clients and testing.
- [Design system](docs/design-system.md) records the colours, styles and components available today.
- Keep runtime archives, environment files, private credentials and production exports out of commits. Track only sample environment files containing placeholders.
- Shared deployment scripts live in `scripts/`. Keep changes to the local and Oracle configurations scoped to the task.

## Verification

Run checks for the parts affected and report what passed, failed or required an unavailable dependency. For a behavioural regression, add a focused test when existing coverage would miss it. Verify shell hooks and metadata changes with isolated Git repositories and representative inputs.

Use test accounts and generated fixtures. For production work, check HTTP readiness, football dataset coverage and any affected signed-in user journey independently.

## Git workflow

- Branch from the current `Development` revision using `<type>/<kebab-case>`, for example `feat/football-data` or `chore/repo-workflow`.
- Group commits around a completed fix or feature. Use a Conventional Commit prefix and the project's wording, such as `chore: fixed session cache bug` and `feat: implemented match lookup`. Keep the title to 72 characters and start the description with lowercase.
- Supported types are `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`, `build`, `ci`, `style` and `revert`.
- Integrate completed work into `Development` through the authorised PR or fast-forward workflow. Reserve `main` and `master` for protected history.
- Preserve shared history and run configured hooks. Keep commit and contributor metadata free of automated attribution. Keep existing author information intact.
- Use GitHub templates when the task calls for an issue or PR. Only publish issues, reviews and comments with authorisation.

Enable the hooks once per clone with `bash scripts/setup-repo-workflow.sh`. Workflow guides live in `.agents/skills/` and cover issue writing, shipping, review, testing and UI. Keep PR title validation and hook commit types in sync.
