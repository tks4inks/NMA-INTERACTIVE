"""Runs a short program and writes down every step. Used by trace.mjs and by the tests."""

import contextlib
import io
import json
import sys
import types


def trace(code):
    frames, out = [], io.StringIO()
    hidden = (types.FunctionType, types.ModuleType, type)

    def note(frame, line):
        stored = {} if line is None else frame.f_locals
        frames.append({
            "line": line or 0,
            "vars": [[k, repr(v)] for k, v in stored.items() if not k.startswith("__") and not isinstance(v, hidden)],
            **({} if frame.f_code.co_name == "<module>" else {"inside": frame.f_code.co_name}),
            "printed": out.getvalue(),
        })

    def watch(frame, event, _arg):
        if frame.f_code.co_filename != "program.py":
            return None
        if event == "line":
            note(frame, frame.f_lineno)
        return watch

    space = {"__name__": "program"}
    with contextlib.redirect_stdout(out):
        compiled = compile(code, "program.py", "exec")
        sys.settrace(watch)
        try:
            exec(compiled, space)
        finally:
            sys.settrace(None)
    frames.append({
        "line": 0,
        "vars": [[k, repr(v)] for k, v in space.items() if not k.startswith("__") and not isinstance(v, hidden)],
        "printed": out.getvalue(),
    })
    return json.dumps(frames)
