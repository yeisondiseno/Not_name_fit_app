from app.modules.plan.domain.walk_levels import WalkLevelInputs, evaluate_walk_levels


def test_default_offers_level_three() -> None:
    result = evaluate_walk_levels(
        WalkLevelInputs(
            chosen_level=None,
            food_setup_completed=True,
            ed_signals=False,
            low_ea_signals=False,
            obstetric_or_lactation=False,
            clinical_exclusion=False,
            effective_screening_status="cleared",
            band="green",
            strength_days_per_week=3,
        )
    )
    assert result.default_level == 2
    assert result.offered_levels == [1, 2, 3]
    assert result.full_walk_target_minutes == 30


def test_ed_signals_hides_level_three() -> None:
    result = evaluate_walk_levels(
        WalkLevelInputs(
            chosen_level=None,
            food_setup_completed=True,
            ed_signals=True,
            low_ea_signals=False,
            obstetric_or_lactation=False,
            clinical_exclusion=False,
            effective_screening_status="cleared",
            band="green",
            strength_days_per_week=3,
        )
    )
    assert result.offered_levels == [1, 2]
    assert result.weekly_goal_days == 0