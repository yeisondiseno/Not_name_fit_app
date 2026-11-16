"""Food branch derivation parity."""

from app.modules.nutrition.domain.food_branches import derive_food_branches, f4_codes_for_storage


def test_ed_trigger_from_prefer_not_to_say() -> None:
    derived = derive_food_branches(
        f4_stored={"E1": "prefer_not_to_say"},
        f3={},
        screening_limited=False,
        screening_obstetric=False,
    )
    assert "ed" in derived["active_branches"]
    assert derived["training_flags"]["ed_signals"] is True
    assert "food_ed" in derived["lock_sources"]


def test_low_ea_from_p1_yes() -> None:
    derived = derive_food_branches(
        f4_stored={"P1": "yes"},
        f3={},
        screening_limited=False,
        screening_obstetric=False,
    )
    assert derived["training_flags"]["low_ea_signals"] is True


def test_f4_storage_drops_no_answers() -> None:
    stored = f4_codes_for_storage({"E1": "no", "E2": "yes", "E3": "no"})
    assert stored == {"E2": "yes"}


def test_referral_priority_ed_over_clinical() -> None:
    derived = derive_food_branches(
        f4_stored={"E1": "yes"},
        f3={"weight_loss_medication": True},
        screening_limited=False,
        screening_obstetric=False,
    )
    assert derived["referral_key"] == "nutrition.referral.disorderedEating"