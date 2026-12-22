"""Checks a learner's code inside the browser. Always returns JSON, and never raises."""

import base64
import contextlib
import io
import json
import sys

LIMIT = 4000  # characters of printed text sent back to the page

QUESTIONS = {
    "SyntaxError": "Python could not read this line. Is a bracket, colon or quote missing?",
    "IndentationError": "The spaces at the start of a line tell Python what belongs together. Do these lines match?",
    "TabError": "This line mixes tabs and spaces. Could you delete the gap and type four spaces?",
    "NameError": "Python has not met this name yet. Is it spelled the same everywhere?",
    "UnboundLocalError": "This name is used before it gets a value. Which line gives it one?",
    "TypeError": "Two things were combined that do not fit together. What kind of thing is each one?",
    "ValueError": "The kind of thing is right, but its value does not fit here. What value arrived?",
    "IndexError": "You asked for an item past the end of the list. How many items does it have?",
    "KeyError": "This drawer label is not in the dictionary. Which labels does it have?",
    "AttributeError": "This thing has no part with that name. What kind of thing is it, and is the name spelled right?",
    "ZeroDivisionError": "Something was divided by zero. Which number could be zero here?",
    "ModuleNotFoundError": "Python can't find a toolbox with that name. Is it spelled right?",
    "ImportError": "The toolbox opened, but this tool is not in it. Is the tool's name spelled right?",
    "RecursionError": "This function keeps calling itself. What would make it stop?",
}


def _error(exc):
    kind = type(exc).__name__
    line = getattr(exc, "lineno", None)
    if line is None:
        tb = exc.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "learner.py":
                line = tb.tb_lineno
            tb = tb.tb_next
    return {"kind": kind, "line": line, "detail": str(exc), "ask": QUESTIONS.get(kind, "What was this line meant to do?")}


def _figures():
    """Every open Matplotlib figure, as PNG pictures."""
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return []
    pictures = []
    for number in plt.get_fignums()[:3]:
        out = io.BytesIO()
        plt.figure(number).savefig(out, format="png", dpi=110, bbox_inches="tight")
        pictures.append(base64.b64encode(out.getvalue()).decode())
    plt.close("all")
    return pictures


def _judge(source, tests, space, printed):
    if "___" in source:
        return {"status": "blank"}
    try:
        with contextlib.redirect_stdout(printed):
            exec(compile(source, "learner.py", "exec"), space)
    except (Exception, SystemExit) as exc:
        return {"status": "error", "error": _error(exc)}
    results = []
    for test in tests:
        # A test can also look at what was printed, and at the code itself.
        scope = {**space, "printed": printed.getvalue(), "source": source}
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                exec(compile(test["code"], "test.py", "exec"), scope)
            results.append({"name": test["name"], "passed": True})
        except AssertionError:
            results.append({"name": test["name"], "passed": False, "ask": test["ask"]})
        except (Exception, SystemExit) as exc:
            results.append({"name": test["name"], "passed": False, "error": _error(exc), "ask": test["ask"]})
    return {"status": "passed" if all(r["passed"] for r in results) else "failed", "tests": results}


def check(source, tests_json):
    printed = io.StringIO()
    result = {"tests": [], **_judge(source, json.loads(tests_json), {"__name__": "learner"}, printed)}
    text = printed.getvalue()
    result["printed"] = text[:LIMIT] + ("\n(and more)" if len(text) > LIMIT else "")
    try:
        result["figures"] = _figures()
    except Exception as exc:
        result.update({"status": "error", "error": _error(exc), "figures": []})
    return json.dumps(result)
