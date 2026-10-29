"""Literal validation constants match TRD §7.3 / §7.10."""

from app.modules.onboarding.domain import limits


def test_limits_match_trd_table() -> None:
    assert limits.BIRTH_YEAR_MIN == 1920
    assert limits.MIN_AGE_YEARS == 18
    assert limits.SEX_OPTIONS == ("female", "male", "prefer_not_to_say")
    assert limits.WEIGHT_KG_MIN == 30.0
    assert limits.WEIGHT_KG_MAX == 250.0
    assert limits.WEIGHT_KG_DECIMALS == 1
    assert limits.HEIGHT_CM_MIN == 120
    assert limits.HEIGHT_CM_MAX == 230
    assert limits.GOAL_OPTIONS == (
        "build_muscle",
        "recomposition",
        "fat_loss",
        "health",
        "performance",
    )
    assert limits.TRAINING_EXPERIENCE_OPTIONS == ("novice", "intermediate", "advanced")
    assert limits.DAYS_PER_WEEK_MIN == 2
    assert limits.DAYS_PER_WEEK_MAX == 6
    assert limits.SESSION_MINUTES_OPTIONS == (30, 45, 60, 75)
    assert limits.EQUIPMENT_OPTIONS == ("full_gym", "home_dumbbells", "bodyweight")
    assert limits.RECURRING_ACTIVITIES_MAX == 4
    assert limits.ACTIVITY_KIND_OPTIONS == ("running", "team_sport", "crossfit", "physical_job")
    assert limits.ACTIVITY_EFFORT_OPTIONS == ("easy", "moderate", "hard")
    assert limits.ACTIVITY_MINUTES_MIN == 10
    assert limits.ACTIVITY_MINUTES_MAX == 720
    assert limits.WEEKDAY_MIN == 1
    assert limits.WEEKDAY_MAX == 7
    assert limits.SLEEP_BASELINE_HOURS_MIN == 5.0
    assert limits.SLEEP_BASELINE_HOURS_MAX == 10.0
    assert limits.SLEEP_BASELINE_HOURS_STEP == 0.5
