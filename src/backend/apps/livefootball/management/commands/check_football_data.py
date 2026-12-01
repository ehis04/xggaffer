import json
from datetime import timedelta

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db.models import Count, Max, Q
from django.utils import timezone

from apps.livefootball.models import Competition, CompetitionFixture, CompetitionTableSnapshot
from apps.predictions.models import FixtureOddsSnapshot
from apps.sync_pipeline.models import PublishedSnapshot, SyncRun
from common.constants import DatasetName, ProviderName, SyncStatus
from common.utils import current_football_season


class Command(BaseCommand):
    help = "Report Premier League fixture, standings, and feed readiness without making changes."

    def add_arguments(self, parser):
        parser.add_argument("--season", default=None, help="Season start year, such as 2026.")
        parser.add_argument("--max-age-hours", type=int, default=48)
        parser.add_argument("--strict", action="store_true", help="Fail if fixtures or standings are missing or stale.")

    def handle(self, *args, **options):
        season = options["season"] or current_football_season()
        if len(season) != 4 or not season.isascii() or not season.isdecimal():
            raise CommandError("Season must be a four-digit starting year.")
        if options["max_age_hours"] <= 0:
            raise CommandError("--max-age-hours must be positive.")
        now = timezone.now()
        cutoff = now - timedelta(hours=options["max_age_hours"])

        competitions = Competition.objects.filter(provider=ProviderName.FOOTBALL_DATA, code="PL")
        fixtures = CompetitionFixture.objects.filter(
            competition__in=competitions, season_label=season, kickoff_at__isnull=False,
        )
        coverage = fixtures.aggregate(
            fixtures=Count("pk"),
            upcoming=Count("pk", filter=Q(kickoff_at__gte=now)),
            results=Count("pk", filter=Q(home_score__isnull=False, away_score__isnull=False)),
            fixtures_synced_at=Max("synced_at"),
        )
        table = (
            CompetitionTableSnapshot.objects.filter(competition__in=competitions, season_label=season)
            .order_by("-synced_at", "-pk")
            .first()
        )
        coverage["table_rows"] = table.rows.count() if table else 0
        coverage["table_synced_at"] = table.synced_at if table else None

        issues = []
        for dataset, count_key, timestamp_key in (
            ("Fixtures", "fixtures", "fixtures_synced_at"),
            ("Standings", "table_rows", "table_synced_at"),
        ):
            if not coverage[count_key]:
                issues.append(f"{dataset} are missing")
            elif not coverage[timestamp_key] or coverage[timestamp_key] < cutoff:
                issues.append(f"{dataset} are stale")

        fixture_runs = SyncRun.objects.filter(
            provider=ProviderName.FOOTBALL_DATA, dataset=DatasetName.FIXTURES, scope_key="livefootball",
        )
        report = {
            "competition": "PL",
            "season": season,
            "status": "degraded" if issues else "ready",
            "issues": issues,
            "coverage": coverage,
            "fixtures_by_season": list(
                CompetitionFixture.objects.filter(competition__in=competitions)
                .values("season_label").annotate(count=Count("pk")).order_by("-season_label")
            ),
            "football_data_token_configured": bool(settings.FOOTBALL_DATA_API_TOKEN.strip()),
            "latest_fixture_sync": fixture_runs.order_by("-started_at").values("status", "finished_at").first(),
            "last_successful_fixture_sync_at": fixture_runs.filter(status=SyncStatus.SUCCESS)
            .aggregate(last=Max("finished_at"))["last"],
            "active_publications": list(
                PublishedSnapshot.objects.filter(surface__in=("livefootball", "predictions"), is_active=True)
                .order_by("surface").values("surface", "published_at", "source_max_fetched_at")
            ),
            "odds_enabled": settings.ODDS_API_ENABLED,
            "odds_snapshots": FixtureOddsSnapshot.objects.filter(league="EPL", season=season).count(),
        }
        self.stdout.write(json.dumps(report, indent=2, default=str))
        if options["strict"] and issues:
            raise CommandError("Premier League coverage check failed.")
