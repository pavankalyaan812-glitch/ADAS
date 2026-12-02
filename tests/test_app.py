"""Build checks for ConfPark Studio (single-file web app). They need only the standard library."""
import json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _build(tmp):
    out = os.path.join(tmp, "app.html")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "app", "build_app.py"), out], capture_output=True, text=True, cwd=ROOT)
    assert r.returncode == 0, r.stderr + r.stdout
    return open(out, encoding="utf-8").read()


def test_app_builds_and_is_self_contained():
    with tempfile.TemporaryDirectory() as tmp:
        html = _build(tmp)
    assert "<script>__THREE__</script>" not in html and "__BOOT__" not in html and "__APPJS__" not in html
    assert "<script>__SAFETYCORE__</script>" not in html and "//@@SAFETY_UI@@" not in html and "window.SafetyCore" in html and "function safeTick" in html
    assert "window.__DATA__" in html and "window.__VIEWER__" in html and "THREE" in html
    assert not re.search(r'<script[^>]+src=', html), "app must not load external scripts at build time"


def test_review_content_is_consistent():
    rv = json.load(open(os.path.join(ROOT, "app", "review_content.json"), encoding="utf-8"))
    assert len(rv["slides"]) >= 8 and len(rv["qa"]) >= 10 and rv["checklist"]
    tokens = set(re.findall(r"\{\{(\w+)\}\}", json.dumps(rv)))
    allowed = {"cov", "nfeat", "kept_n", "kept", "coll_none", "coll_fixed", "coll_shield", "t_none", "t_fixed", "t_shield", "n_eps"}
    assert tokens <= allowed, tokens - allowed
    for s in rv["slides"]:
        assert s["notes"].strip() and (s.get("title") or s["name"])


def test_review_guide_has_no_unfilled_tokens():
    with tempfile.TemporaryDirectory() as tmp:
        _build(tmp)
    txt = open(os.path.join(ROOT, "docs", "REVIEW_GUIDE.md"), encoding="utf-8").read()
    assert "{{" not in txt and "Run of show" in txt and "Likely questions" in txt
