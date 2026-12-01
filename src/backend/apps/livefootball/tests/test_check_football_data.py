import json
from datetime import timedelta
from io import StringIO

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase
from django.utils import timezone

from apps.livefootball.models import Competition, CompetitionFixture, CompetitionTableSnapshot
from common.constants import ProviderName


class CheckFootballDataTests(TestCase):
    def test_empty_database_reports_missing_coverage_and_fails_strict_mode(self):
        output = StringIO()
        with self.assertRaises(CommandError):
            call_command("check_football_data", season="2026", strict=True, stdout=output)

        report = json.loads(output.getvalue())
        self.assertEqual(report["status"], "degraded")
        self.assertEqual(report["issues"], ["Fixtures are missing", "Standings are missing"])

    def test_old_fixture_timestamp_is_reported_as_stale(self):
        competition = Competition.objects.create(
            provider=ProviderName.FOOTBALL_DATA, code="PL", external_id="2021", name="Premier League",
        )
        now = timezone.now()
        CompetitionFixture.objects.create(
            competition=competition, season_label="2026", external_match_id="1",
            home_team_name="Arsenal", away_team_name="Chelsea",
            kickoff_at=now + timedelta(hours=1), synced_at=now - timedelta(hours=49),
        )
        CompetitionTableSnapshot.objects.create(competition=competition, season_label="2026", synced_at=now)
        output = StringIO()
        call_command("check_football_data", season="2026", stdout=output)

        report = json.loads(output.getvalue())
        self.assertEqual(report["coverage"]["upcoming"], 1)
        self.assertEqual(report["issues"], ["Fixtures are stale", "Standings are missing"])
