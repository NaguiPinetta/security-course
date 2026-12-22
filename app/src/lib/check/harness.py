"""Exercise harness: runs a learner's code, then hidden tests, and explains what went wrong.

Used by the in-browser runner (Pyodide, in a Web Worker) and by the Node tests. Standard library only.
Entry point: api(kind, payload_json) -> result_json, with kind "syntax", "run" or "check".
See README.md in this folder for the exercise format and the test helpers.
"""
import ast
import builtins
import io
import json
import os
import re
import shutil
import sys
import tempfile
import traceback
from contextlib import contextmanager, redirect_stderr, redirect_stdout

FILE = "<your code>"
MAX_OUT = 20_000  # characters of output kept; the rest is cut


class Fail(Exception):
    """A hidden test failed. The message is shown to the learner as it is."""


class _Cap(io.StringIO):
    def write(self, s):
        if self.tell() < MAX_OUT:
            return super().write(s[: MAX_OUT - self.tell()])
        return len(s)


# ---------- plain-English explanations ----------

def _explain_syntax(e):
    m = (e.msg or "").lower()
    if isinstance(e, IndentationError) or "indent" in m:
        if "expected an indented block" in m:
            return "The line after one ending in a colon must be indented (4 spaces is the habit)."
        if "unexpected indent" in m:
            return "This line is indented but nothing above it opens a block. Remove the spaces at its start."
        return "The lines of one block must start at exactly the same column. Use 4 spaces, not tabs."
    if "expected ':'" in m:
        return "Lines that start a block (if, elif, else, for, while, def, class) end with a colon."
    if "unterminated string" in m or "unterminated triple-quoted" in m:
        return "A string is missing its closing quote. Each quote you open needs a matching one."
    if "was never closed" in m:
        return "A bracket opened here is never closed. Count the ( [ { and their partners."
    if "unmatched" in m or "does not match opening" in m:
        return "There is a closing bracket without a matching opening one, or the pair is mixed up."
    if "perhaps you forgot a comma" in m:
        return "Two values sit side by side. Put a comma between items in a list or between arguments."
    if "cannot assign to" in m or "maybe you meant '=='" in m:
        return "A single = stores a value. To compare two values, use ==."
    if "invalid character" in m:
        return "There is a character Python does not read, often a curly quote pasted from a document. Use straight quotes."
    return "Python could not read this line. Look for a missing colon, bracket or quote here or on the line before."


def _explain(e):
    name = type(e).__name__
    msg = str(e)
    if isinstance(e, UnboundLocalError):
        return "This function assigns to the name, so Python treats it as local, but it is used before the assignment."
    if isinstance(e, NameError):
        n = getattr(e, "name", None) or (re.findall(r"'([^']+)'", msg) or ["?"])[0]
        return f"Python does not know the name `{n}`. Check the spelling (names are case-sensitive) and that it is defined before this line runs."
    if isinstance(e, TypeError):
        if "can only concatenate str" in msg or "must be str, not" in msg:
            return "You joined text and a number with +. Turn the number into text first with str(), or use an f-string."
        if "unsupported operand" in msg:
            return "This operator does not work on these two types. Check what each side holds, for example with type()."
        if "positional argument" in msg or "required" in msg and "argument" in msg:
            return "The function was called with the wrong number of arguments. Compare the call with the def line."
        if "NoneType" in msg:
            return "A value is None here. A common cause is a function that prints its result instead of returning it."
        if "not callable" in msg:
            return "You put () after something that is not a function, or a variable has the same name as a function."
        if "not subscriptable" in msg:
            return "You used [ ] on a value that does not hold items, such as a number or None."
        return "A value has the wrong type for this operation. Check the types on this line."
    if isinstance(e, ValueError):
        if "invalid literal for int()" in msg:
            return "int() only converts text that looks like a whole number, such as '42'. Clean the text first, or use float() for decimals."
        return "The type is right, but this particular value cannot be used here."
    if isinstance(e, ZeroDivisionError):
        return "You divided by zero. Check the divisor before dividing."
    if isinstance(e, IndexError):
        return "You asked for a position past the end. Positions start at 0, so the last one is len(...) - 1."
    if isinstance(e, KeyError):
        return f"The dictionary has no key {msg}. Check with `in` first, or use .get(key, default)."
    if isinstance(e, AttributeError):
        if "NoneType" in msg:
            return "A value is None here, so it has no attributes. Find where it was supposed to get a real value."
        return "This kind of value has no attribute with that name. Check the spelling, and check the value's type."
    if isinstance(e, RecursionError):
        return "A function kept calling itself and never reached a stopping case."
    if isinstance(e, ModuleNotFoundError):
        return "This module is not available here. In the browser only Python's standard library is installed."
    if isinstance(e, EOFError):
        return "input() was called more times than this exercise gives input for."
    if isinstance(e, AssertionError):
        return "An assert statement in your code found a false condition."
    return f"{name} was raised."


def _user_line(tb):
    line = None
    for fr in traceback.extract_tb(tb):
        if fr.filename == FILE:
            line = fr.lineno
    return line


def _describe(e, code):
    if isinstance(e, SyntaxError):
        d = _syntax_info(e)
    else:
        line = _user_line(e.__traceback__)
        d = {"type": type(e).__name__, "msg": str(e), "line": line, "explain": _explain(e)}
    lines = code.split("\n")
    if d.get("line") and 0 < d["line"] <= len(lines):
        d["source"] = lines[d["line"] - 1].strip()
    return d


def _syntax_info(e):
    return {
        "type": type(e).__name__,
        "msg": e.msg,
        "line": e.lineno,
        "col": e.offset,
        "end_line": getattr(e, "end_lineno", None),
        "end_col": getattr(e, "end_offset", None),
        "explain": _explain_syntax(e),
    }


# ---------- running learner code ----------

@contextmanager
def _workspace(files):
    """A fresh folder per run: the exercise's files written into it, made the current folder and put first
    on sys.path (so `import util` finds a provided module). Everything is undone afterwards."""
    d = tempfile.mkdtemp(prefix="exercise-")
    for rel, text in (files or {}).items():
        path = os.path.join(d, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
    old_cwd = os.getcwd()
    os.chdir(d)
    sys.path.insert(0, d)
    try:
        yield d
    finally:
        os.chdir(old_cwd)
        if d in sys.path:
            sys.path.remove(d)
        for name, mod in list(sys.modules.items()):
            if (getattr(mod, "__file__", None) or "").startswith(d):
                del sys.modules[name]
        shutil.rmtree(d, ignore_errors=True)  # only the temporary folder made above


def syntax(code):
    try:
        compile(code, FILE, "exec")
    except SyntaxError as e:  # includes IndentationError and TabError
        return _syntax_info(e)
    except ValueError as e:  # e.g. null bytes
        return {"type": "ValueError", "msg": str(e), "line": 1, "col": 1, "explain": "The code contains a character Python cannot read."}
    return None


def _execute(code, stdin):
    feed = [str(x) for x in (stdin or [])]
    out, err = _Cap(), _Cap()

    def fake_input(prompt=""):
        out.write(str(prompt))
        if not feed:
            raise EOFError("input() was called, but there is no more input for this exercise")
        value = feed.pop(0)
        out.write(value + "\n")  # echo, as a terminal would show it
        return value

    bdict = dict(vars(builtins))
    bdict["input"] = fake_input
    ns = {"__name__": "__main__", "__builtins__": bdict}
    error = None
    with redirect_stdout(out), redirect_stderr(err):
        try:
            exec(compile(code, FILE, "exec"), ns)
        except SystemExit:
            pass
        except BaseException as e:  # noqa: BLE001 - every learner error is reported, never raised
            error = _describe(e, code)
    return ns, out, err, error


def run(code, stdin=None, files=None):
    with _workspace(files):
        _, out, err, error = _execute(code, stdin)
    return {"stdout": out.getvalue(), "stderr": err.getvalue(), "error": error}


# ---------- test helpers (available by name inside the hidden tests) ----------

def _short(v, n=80):
    r = repr(v)
    return r if len(r) <= n else r[: n - 3] + "..."


def _call_text(fn, args, kwargs):
    parts = [_short(a, 40) for a in args] + [f"{k}={_short(v, 40)}" for k, v in kwargs.items()]
    return f"{fn}({', '.join(parts)})"


class _Helpers:
    def __init__(self, ns, program_out, tree):
        self.ns, self.program_out, self.tree = ns, program_out, tree

    def get(self, name, kind="name"):
        if name not in self.ns:
            raise Fail(f"Your code does not define `{name}`. Check the spelling, and that it is not inside another block.")
        return self.ns[name]

    def _fn(self, name):
        f = self.get(name)
        if not callable(f):
            raise Fail(f"`{name}` should be a function (made with def), but it is {_short(f)}.")
        return f

    def expect(self, got, want, msg=None):
        if got != want or isinstance(got, bool) != isinstance(want, bool):
            raise Fail(msg or f"Expected {_short(want)}, got {_short(got)}.")

    def expect_call(self, name, args=(), want=None, msg=None, kwargs=None):
        kwargs = kwargs or {}
        f = self._fn(name)
        text = _call_text(name, args, kwargs)
        got = self._call(f, text, args, kwargs)
        if got is None and want is not None:
            raise Fail(f"{text} returned None, expected {_short(want)}. Does the function `return` its result (printing is not returning)?")
        if type(got) is not type(want) and not (type(got) in (int, float) and type(want) in (int, float)):
            raise Fail(f"{text} returned {_short(got)} (a {type(got).__name__}), expected {_short(want)} (a {type(want).__name__})." + (f" {msg}" if msg else ""))
        if got != want:
            raise Fail(f"{text} returned {_short(got)}, expected {_short(want)}." + (f" {msg}" if msg else ""))
        return got

    def _call(self, f, text, args, kwargs):
        out = _Cap()
        try:
            with redirect_stdout(out):
                return f(*args, **kwargs)
        except Fail:
            raise
        except Exception as e:  # noqa: BLE001
            line = _user_line(e.__traceback__)
            where = f" (line {line} of your code)" if line else ""
            raise Fail(f"{text} raised {type(e).__name__}: {e}{where}. {_explain(e)}") from None

    def expect_raises(self, name, args=(), exc=Exception, msg=None, kwargs=None):
        kwargs = kwargs or {}
        f = self._fn(name)
        text = _call_text(name, args, kwargs)
        try:
            with redirect_stdout(_Cap()):
                got = f(*args, **kwargs)
        except exc:
            return
        except Exception as e:  # noqa: BLE001
            raise Fail(f"{text} raised {type(e).__name__}, expected {exc.__name__}." + (f" {msg}" if msg else "")) from None
        raise Fail(f"{text} returned {_short(got)}, but it should raise {exc.__name__}." + (f" {msg}" if msg else ""))

    def read_file(self, path):
        """Text of a file in the exercise folder (for checking what the learner's code wrote)."""
        if not os.path.exists(path):
            raise Fail(f"Your code did not create the file {path!r}.")
        with open(path, encoding="utf-8") as f:
            return f.read()

    def output(self):
        return self.program_out

    def expect_output(self, want, msg=None):
        norm = lambda s: "\n".join(line.rstrip() for line in s.strip("\n").split("\n"))
        got = norm(self.program_out)
        if got != norm(want):
            if not got:
                raise Fail(msg or "Your program printed nothing. Use print() to show the result.")
            gl, wl = got.split("\n"), norm(want).split("\n")
            for i, (g, w) in enumerate(zip(gl, wl), 1):
                if g != w:
                    raise Fail((msg + " " if msg else "") + f"Line {i} of the output is {g!r}, expected {w!r}.")
            raise Fail((msg + " " if msg else "") + f"Your program printed {len(gl)} line(s), expected {len(wl)}.")

    def _nodes(self, kind):
        return [n for n in ast.walk(self.tree) if type(n).__name__ == kind]

    def uses(self, kind, msg):
        if not self._nodes(kind):
            raise Fail(msg)

    def not_uses(self, kind, msg):
        if self._nodes(kind):
            raise Fail(msg)

    def calls(self, fname, msg):
        found = any(isinstance(n.func, ast.Name) and n.func.id == fname or isinstance(n.func, ast.Attribute) and n.func.attr == fname for n in self._nodes("Call"))
        if not found:
            raise Fail(msg)

    def defines(self, name, msg=None):
        if name not in self.ns:
            raise Fail(msg or f"Define `{name}` in your code.")

    def exports(self):
        names = ["get", "read_file", "expect", "expect_call", "expect_raises", "output", "expect_output", "uses", "not_uses", "calls", "defines"]
        d = {n: getattr(self, n) for n in names}
        d["Fail"] = Fail
        return d


def check(code, tests, stdin=None, files=None):
    with _workspace(files):
        return _check(code, tests, stdin)


def _check(code, tests, stdin):
    s = syntax(code)
    if s:
        return {"stdout": "", "stderr": "", "error": s, "tests": [], "passed": 0, "total": 0, "ok": False}
    ns, out, err, error = _execute(code, stdin)
    res = {"stdout": out.getvalue(), "stderr": err.getvalue(), "error": error, "tests": []}
    tns = {}
    exec(compile(tests, "<tests>", "exec"), tns)
    fns = [(k, v) for k, v in tns.items() if k.startswith("test_") and callable(v)]
    if error:
        res.update(passed=0, total=len(fns), ok=False)
        return res
    helpers = _Helpers(ns, out.getvalue(), ast.parse(code)).exports()
    for k, f in fns:
        # learner names first, helpers on top: tests may call learner functions directly
        f.__globals__.update({k: v for k, v in ns.items() if not k.startswith('__')})
        f.__globals__.update(helpers)
        name = (f.__doc__ or k[5:].replace("_", " ")).strip()
        try:
            f()
            res["tests"].append({"name": name, "ok": True})
        except Fail as e:
            res["tests"].append({"name": name, "ok": False, "msg": str(e)})
        except Exception as e:  # noqa: BLE001 - a broken hidden test is reported, not raised
            line = _user_line(e.__traceback__)
            if line:  # the learner's code raised while a test called it
                msg = f"Your code raised {type(e).__name__}: {e} (line {line} of your code). {_explain(e)}"
            else:
                msg = f"Test error ({type(e).__name__}: {e}). This is a bug in the exercise, not in your code."
            res["tests"].append({"name": name, "ok": False, "msg": msg})
    passed = sum(t["ok"] for t in res["tests"])
    res.update(passed=passed, total=len(fns), ok=passed == len(fns) and len(fns) > 0)
    return res


def api(kind, payload):
    p = json.loads(payload)
    if kind == "syntax":
        r = syntax(p["code"])
    elif kind == "run":
        r = run(p["code"], p.get("stdin"), p.get("files"))
    elif kind == "check":
        r = check(p["code"], p["tests"], p.get("stdin"), p.get("files"))
    else:
        raise ValueError(kind)
    return json.dumps(r)
