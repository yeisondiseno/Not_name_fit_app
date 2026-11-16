from app.modules.plan.domain.day_kinds import compute_day_kinds, summarize_day_kinds


def test_three_day_pattern_mon_wed_fri() -> None:
    mapping = compute_day_kinds([1, 3, 5], 3)
    assert mapping == {
        "1": "strength",
        "2": "complementary",
        "3": "strength",
        "4": "complementary",
        "5": "strength",
        "6": "walk",
        "7": "rest",
    }
    assert summarize_day_kinds(mapping)["rest"] == 1