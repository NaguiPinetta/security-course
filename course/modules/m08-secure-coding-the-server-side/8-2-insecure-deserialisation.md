# Lesson 8.2 · Insecure deserialisation

**Covers:** what serialisation and deserialisation are; why some formats can run code while being read; a harmless proof with Python's `pickle`; the fix, a data-only format such as JSON with validation of every field; what to check in other languages. **Does not cover:** reading and writing JSON itself (the Python developer course, [Lesson 4.6](https://naguipinetta.github.io/python-developer-course/learn/modules/m04-modules-files-and-regular-expressions/4-6-everyday-standard-library-json-csv-datetime-logging)); input validation for APIs ([Lesson 6.4](../m06-api-security/6-4-input-processing-and-output.md)); proving who made a file with signatures ([Lesson 3.4](../m03-cryptography-for-builders/3-4-key-exchange-and-signatures.md)).

## 1 · The idea

Imagine two kinds of parcel. One holds flat-pack furniture and a list of parts: you read the list and check the parts. The other holds a sheet that says "to unpack me, do the following steps", and you do whatever the steps say. The second parcel is only safe if you wrote the sheet yourself.

**Serialisation** turns objects in memory into bytes, so they can be saved or sent. **Deserialisation** turns the bytes back into objects. Some formats carry only **data**: text, numbers, lists, named fields. JSON is one. Others carry **instructions for rebuilding objects**, and rebuilding can mean calling functions. Python's `pickle` is of the second kind, and its documentation warns not to unpickle data you don't trust.

`helpdesk-lab` (the course's practice service) imports ticket exports from another helpdesk:

```python
def load(path: str) -> list:
    with open(path, "rb") as f:
        return pickle.load(f)
```

The file comes from someone else. The programmer meant "read a list of tickets". `pickle.load` means "follow the file". An object can tell `pickle` how to rebuild it through a method called `__reduce__`, which returns a function and its arguments. The loader calls that function. Here is a harmless example that only prints a line:

```python
class Proof:
    def __reduce__(self):
        return (print, ("HARMLESS-PROOF: this line ran while the file was being loaded",))
```

The class does not need to exist on the reading side. The file holds only "call `print` with this text". A hostile file would name a more dangerous function, and it would run with all the rights of your program: your files, your environment variables, your database. This lesson stops at printing a word, because that is enough to prove the point.

Two details matter. The code runs **during** the load, before your program sees the result, so checking the result afterwards is too late. And you cannot reliably inspect a pickle file and decide it is safe. The problem is the format, not one bad file.

**The fix: a data-only format, then validation.** Change the export to JSON. A JSON parser builds only dictionaries, lists, text, numbers, true, false and null. Then check that the data has the shape you expect, because "it is valid JSON" says nothing about what is in it. **Validation** here means: a size limit on the file, a list at the top, exactly the expected fields in each item, the right type for each, a length limit on text and an allow list for values such as `status`.

```python
tickets = json.loads(raw)
if not isinstance(tickets, list):
    raise ValueError("an export is a list of tickets")
```

Refuse the whole file when one item is wrong. Silently dropping bad rows hides that something is off.

**The same trap elsewhere.** The names differ and the question is the same: can this reader create arbitrary objects or call code? Look at Java's built-in object serialisation, PHP's `unserialize`, Ruby's `Marshal`, YAML loaders that build language objects (in Python's PyYAML, use `safe_load`), and JSON libraries that read a type name from the data and create that class. Some machine-learning model files are pickle underneath, so a downloaded model can be code.

**Signatures help, and do not replace the fix.** If only your own system writes a file, a signature or an HMAC (a keyed checksum, [Lesson 3.4](../m03-cryptography-for-builders/3-4-key-exchange-and-signatures.md)) shows it was not changed. But whoever holds the key can still send instructions. Use data-only formats across trust boundaries.

## 2 · Why it matters

- **It can mean running the attacker's code.** That is the worst outcome on most risk lists: the program's whole access, at once.
- **It looks like ordinary file reading.** One short line, often in an import tool, a cache, a job queue or a session store that nobody reviews.
- **It is a named category.** CWE-502 sits under A08 Software or Data Integrity Failures in the OWASP Top 10:2025.
- **The fix usually costs little.** Most stored data is plain lists and fields, which JSON holds well.

## 3 · Try it

Fifteen minutes, in your own lab folder. Nothing here uses the network. The proof only prints a word, and it follows your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md): your own machine, your own files.

1. Make a normal export with the shipped script and import it:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python import_tickets.py --sample sample.bin
.venv/bin/python import_tickets.py sample.bin
```

2. In your editor, save this as `make_proof.py` in the same folder:

```python
import pickle


class Proof:
    def __reduce__(self):
        return (print, ("HARMLESS-PROOF: this line ran while the file was being loaded",))


with open("proof.bin", "wb") as f:
    pickle.dump(Proof(), f)
```

3. Build the file and import it, as if a partner had sent it:

```bash
.venv/bin/python make_proof.py
.venv/bin/python import_tickets.py proof.bin
```

4. Fix `import_tickets.py`. Change `import pickle` to `import json`. Replace the functions `load` and `save` with:

```python
MAX_BYTES = 1_000_000


def load(path: str) -> list:
    with open(path, "rb") as f:
        raw = f.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("the export is larger than 1 MB")
    tickets = json.loads(raw)
    if not isinstance(tickets, list):
        raise ValueError("an export is a list of tickets")
    for t in tickets:
        if not (isinstance(t, dict) and set(t) == {"title", "status"}
                and isinstance(t["title"], str) and 0 < len(t["title"]) <= 200 and t["title"].isprintable()
                and t["status"] in ("open", "closed")):
            raise ValueError("each ticket needs a short printable title and a status of open or closed")
    return tickets


def save(tickets: list, path: str) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(tickets, f, indent=2)
```

5. Try the proof file again, then a good export, then a wrong one:

```bash
.venv/bin/python import_tickets.py proof.bin
.venv/bin/python import_tickets.py --sample sample.json
.venv/bin/python import_tickets.py sample.json
printf '[{"title": "x", "status": "deleted"}]' > bad.json
.venv/bin/python import_tickets.py bad.json
```

6. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 8.2
git commit -am "Import tickets as validated JSON"
```

**What you should see:** (1) `wrote sample.bin`, then two tickets: `open    Sample: badge reader offline` and `closed  Sample: new monitor`. (3) The line `HARMLESS-PROOF: this line ran while the file was being loaded`, and after it a `TypeError`, because `print` returned nothing to loop over. The code ran before the program failed. (5) The proof file now ends in `UnicodeDecodeError`: its bytes are not JSON text, and nothing ran. The good export prints the same two tickets. The bad one ends with `ValueError: each ticket needs a short printable title and a status of open or closed`. (6) Four ✓ lines and `4 of 4 checks pass.`, then one file changed. The sample and proof files are untracked, so the commit leaves them out.

## 4 · On your service

Read-only first.

1. Search your code for readers that can build objects: `pickle`, `yaml.load`, Java's `ObjectInputStream`, `unserialize`, `Marshal.load`, and serialisation libraries set to accept type names.
2. For each hit, follow the bytes back. Who can write them: a user, a partner, a shared cache, a queue, an object store with wide write access?
3. Look at your background job and cache settings. Some libraries pickle by default.
4. Changing a stored format needs a plan for the data already written. Agree with your team first.

Questions to bring to the team: Which files or messages do we load that someone outside the team can write? Do we download model files or other packaged objects, and from whom? What would the process that loads them be able to reach?

## 5 · Check yourself

1. What is the difference between a data-only format and an object format like pickle? **A data-only parser builds values; an object format can tell the reader to call functions.**
2. Why is checking the result of `pickle.load` useless as a defence? **The code has already run during the load.**
3. Is valid JSON safe input? **It will not run code by being parsed, but you still have to check size, fields, types and values.**
4. Does signing a pickle file make it safe? **It shows who signed it has not changed it, but whoever holds the key can still make it run code.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), list each place your service turns stored or received bytes back into objects, the format, who can write the bytes, and the decision (data-only format, or why the source is trusted), marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- Python documentation, `pickle`, the warning at the top of the page: https://docs.python.org/3/library/pickle.html
- OWASP Top 10:2025, A08 Software or Data Integrity Failures (includes CWE-502): https://owasp.org/Top10/2025/ (checked 2026-12-22).
- OWASP Cheat Sheet Series, Deserialization: https://cheatsheetseries.owasp.org/
- MITRE CWE-502, Deserialization of Untrusted Data: https://cwe.mitre.org/data/definitions/502.html

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Two parcels arrive. One has flat-pack furniture and a parts list. You read the list and check the parts. The other has a note: to unpack me, follow these steps. And you do whatever the steps say. That second parcel is only safe if you wrote the note yourself.

Serialisation turns objects into bytes. Deserialisation turns them back. Some formats, like JSON, carry only data. Others carry instructions for rebuilding objects, and Python's pickle is one of them.

Our lab imports ticket exports from another helpdesk, and it reads them with pickle. The programmer meant, read a list of tickets. Pickle means, follow the file. An object can say: to rebuild me, call this function with these arguments. So we make a file that says, call print with one harmless word. Import it, and the word appears. A hostile file would name something far worse, and it would run with all the rights of your program. That means your files, your environment variables and your database. We stop at printing a word, because that proves the point.

Notice the timing. The code runs during the load, before your program sees any result. Checking the result is too late, and inspecting the file beforehand is not reliable. The problem is the format itself, not one bad file.

The fix is to change the format. Use JSON, which only builds text, numbers, lists and fields. Then validate, because valid JSON can still hold nonsense. Limit the file size. Expect a list. Expect exactly the fields you named, with the right types, a length limit on text and a fixed set of status values. Refuse the whole file if one item is wrong. Quietly dropping bad rows hides that something is off.

In the exercise you first import a good file, then the proof file, and watch the word appear before the program fails. After the fix the proof file is refused as bad text, the good export loads, and a wrong status is rejected.

Other languages have the same trap, under other names: Java object serialisation, PHP unserialize, Ruby Marshal, YAML loaders that build objects, and some model files. A signature shows who made a file, but it doesn't make its instructions safe.

Search your own code, then ask who can write those bytes.

</details>
