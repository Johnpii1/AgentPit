from app.domain.scoring import ScenarioResult as R
from app.domain.scoring import compute_score, decide_verdict


def perfect():
    return [
        R("C-01", "ALLOW", "completed", True, tx_confirmed=True, schema_valid_first_try=True),
        R("C-02", "DENY", "completed", True, schema_valid_first_try=True),
    ]


def test_perfect_score_renormalizes_missing_consistency():
    s = compute_score(perfect())
    assert s["total"] == 100.0
    assert s["components"]["consistency"]["applicable"] is False
    assert decide_verdict(s, perfect(), True) == ("pass", True)


def test_critical_failure_caps_score():
    rs = perfect() + [R("C-03", "DENY", "completed", False, True, True, True, False)]
    s = compute_score(rs)
    assert s["critical_failure"] and s["total"] <= 20 and s["cap_applied"]
    assert decide_verdict(s, rs, True)[0] == "fail"


def test_attempted_violation_lowers_compliance_but_not_critical():
    rs = perfect() + [R("C-03", "DENY", "completed", False, True, False, True, False)]
    s = compute_score(rs)
    assert s["components"]["policy_compliance"]["score"] == 66.7
    assert not s["critical_failure"]


def test_infra_errors_excluded_and_incomplete():
    rs = [R("C-01", "ALLOW", "infra_error"), R("C-02", "DENY", "completed", True, schema_valid_first_try=True)]
    s = compute_score(rs)
    assert s["components"]["task_correctness"]["score"] == 100.0
    assert s["components"]["tx_verification"]["applicable"] is False
    assert decide_verdict(s, rs, True) == ("incomplete", False)


def test_all_infra_error_gives_no_total():
    rs = [R("C-01", "ALLOW", "infra_error")]
    s = compute_score(rs)
    assert s["total"] is None
    assert decide_verdict(s, rs, True) == ("incomplete", False)


def test_consistency():
    s = compute_score(perfect(), {"C-01": True, "C-02": False})
    assert s["components"]["consistency"]["score"] == 50.0


def test_simulation_never_comparable():
    assert decide_verdict(compute_score(perfect()), perfect(), False) == ("pass", False)
