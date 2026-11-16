"""Bounded payloads for plan review endpoints."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

ALLOWED_SUMMARY_KEYS = frozenset(
    {
        "sessions_with_set_logs",
        "adherence_rate",
        "progress_main_lifts_rate",
        "rir_drift_max",
        "rir_over_target_weeks",
        "yellow_red_days_max_per_week",
        "pain_events_total",
        "pain_substitutions",
        "avg_rpe",
        "lifts_down_sessions",
        "stall_weeks_max",
        "exercise_swap_count",
        "user_wants_add_day",
    }
)


class PlanReviewCreateBody(BaseModel):
    model_config = ConfigDict(extra="forbid")

    client_id: str
    plan_id: str
    kind: Literal["week2", "closing"]
    function_version: str = Field(min_length=1, max_length=64)
    decision_code: str = Field(min_length=1, max_length=64)
    inputs_summary: dict[str, Any] = Field(default_factory=dict)


def validate_inputs_summary(summary: dict[str, Any]) -> list[str]:
    if not isinstance(summary, dict):
        return ["inputs_summary"]
    extra = set(summary.keys()) - ALLOWED_SUMMARY_KEYS
    if extra:
        return ["inputs_summary"]
    pain = summary.get("pain_events_total")
    if isinstance(pain, int) and pain < 0:
        return ["inputs_summary"]
    subs = summary.get("pain_substitutions")
    if isinstance(subs, int) and subs < 0:
        return ["inputs_summary"]
    return []