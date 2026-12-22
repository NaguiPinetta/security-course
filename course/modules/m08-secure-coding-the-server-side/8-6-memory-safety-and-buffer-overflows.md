# Lesson 8.6 · Memory safety and buffer overflows

**Covers:** buffer overflow and use after free in plain words; which languages prevent them; how they still reach a Python, Node or Java service through native extensions, image libraries and parsers; what a team can do: update, isolate, limit, and in brief sanitizers and fuzzing. **Does not cover:** writing or studying exploits (not part of this course); finding vulnerable dependencies ([Lesson 10.4](../m10-dependencies-and-the-supply-chain/10-4-scanning-dependencies-with-osv-scanner.md)); locking down a container (the Docker course, [Lesson 13.1](https://naguipinetta.github.io/docker-course/learn/modules/m13-container-security-at-runtime/13-1-least-privilege-capabilities-and-no-new-privileges)).

## 1 · The idea

Picture a row of numbered mailboxes with no walls between them. Box 1 to box 8 are yours. If you push twelve letters in, the last four land in your neighbour's box. Nothing stops you, and your neighbour now reads your letters as their own.

A program's memory is such a row. A **buffer** is a stretch of it set aside for some data, for example 8 bytes for a name. A **buffer overflow** is writing (or reading) past its end. Writing past the end changes whatever lives next door: another variable, a length, or information the program uses to decide what to run next. Reading past the end can copy out data that was never meant to leave.

A **use after free** is a second classic mistake. A program returns a piece of memory to be reused, and later uses its old note of where that was. Imagine keeping the key to a hotel room after checking out. The room now belongs to another guest. Whatever you do in there affects them, and whatever they left is visible to you.

Both are failures of **memory safety**: the guarantee that a program only touches memory it is allowed to, while it is allowed to. In C and C++ the programmer has to ensure this by hand. A single mistake can crash the program, leak data or, in the worst case, let someone who controls the input run code of their choice.

**Memory-safe languages** check this for you. Python, Java, JavaScript, Go, C#, Swift and Rust stop an out-of-range access, usually with an error, and manage when memory can be reused. In Python:

```python
memory = bytearray(4)
memory[9] = 1        # IndexError: bytearray index out of range
```

Rust does this without a garbage collector (the part of a language that frees unused memory for you), so it is used for work that C and C++ used to own. The guarantees have escape hatches: Rust's `unsafe` blocks, Go's `unsafe` package, Java's native interface. Safe languages also do not fix the other bugs in this module.

**So why care in a Python, Node or Java team?** Because your service is not made only of your language. The interpreter or virtual machine is largely written in C or C++. So are many libraries behind friendly functions: image resizing, video and audio tools, compression, XML and other parsers, database engines, cryptography. A package with compiled parts is called a **native extension**. When a user uploads a picture and your code calls a one-line resize, their bytes are read by that compiled code. A safe language on top does not protect the unsafe code underneath.

The risk is highest where compiled code reads **untrusted input in a complicated format**: images, documents, fonts, archives, media, network protocols.

**What a team can do.** You will rarely fix these bugs yourself. You can make them less likely to matter.

- **Update.** This is the main control. Keep the runtime, the base image and dependencies current, and watch advisories for the libraries that read untrusted files.
- **Reduce.** Accept only the formats you need. Limit sizes and dimensions before parsing. Remove tools you do not use from the image.
- **Isolate.** Run risky parsing in a separate process or container with no secrets, no network, little memory and a time limit. A crash or a takeover then reaches less.
- **Choose safe code for new parsers.** CISA and the US National Security Agency published joint guidance in June 2025 that encourages moving to memory-safe languages.
- **If you write C or C++,** or a native extension, test with **sanitizers** (compiler options that stop the program at the first bad memory access) and with **fuzzing** (a tool that feeds large numbers of generated inputs to a function and watches for crashes). Operating system protections make exploitation harder, and they do not remove the bug.

## 2 · Why it matters

- **A file can be the attack.** An image or document that a user uploads reaches compiled parsing code with no special permission.
- **You inherit it silently.** `pip install` or `npm install` can bring native code you never look at.
- **It is a long-lived class of serious flaws,** which is why governments publish guidance about it.
- **Your controls are ordinary ones:** patching, limits and isolation, all within reach of a small team.

## 3 · Try it

Fifteen minutes. No exploit, only a pretend memory in a Python `bytearray`.

1. Make a folder and save this as `~/security-practice/memory-sim/sim.py`:

```python
# A pretend block of memory: an 8-byte name slot, then a 4-byte role that belongs to something else.
memory = bytearray(b"--------user")
NAME_SIZE = 8


def save_name(name: bytes) -> None:
    for i, byte in enumerate(name):
        memory[i] = byte  # nothing compares i with the size of the name slot


save_name(b"alice")
print(bytes(memory))
save_name(b"AAAAAAAAboss")
print(bytes(memory))
```

2. Run it with the lab's Python:

```bash
cd ~/security-practice/memory-sim
~/security-practice/helpdesk-lab/.venv/bin/python sim.py
```

3. Add a bounds check as the first lines of `save_name`, then run step 2 again:

```python
    if len(name) > NAME_SIZE:
        raise ValueError("name is longer than its slot")
```

4. Now look for compiled code in your own lab, a project written in Python:

```bash
cd ~/security-practice/helpdesk-lab
find .venv -name '*.so'
.venv/bin/python -c "import sqlite3; print(sqlite3.sqlite_version)"
```

**What you should see:** (2) `b'alice---user'`, then `b'AAAAAAAAboss'`: the second name ran over the role. Python did not stop it, because the whole `bytearray` is one object; the two slots exist only in our heads, as they do in C. (3) The first line prints, then `ValueError: name is longer than its slot`, and the role stays `user`. (4) At least one compiled file, such as `markupsafe/_speedups...so` (the ending differs by system, and Windows uses `.pyd`), and a version number of SQLite, a database engine written in C. Yours may differ. Then do the exercise below, which asks for a safe write that also handles negative positions.

## 4 · On your service

Read-only first.

1. List the places your service parses files or formats from outside: images, PDFs, spreadsheets, archives, media.
2. For each, name the library and whether it has compiled parts. Check how you learn about a security release of it and of your base image.
3. Ask what that process can reach: secrets, the database, the internet. That is the size of the problem if parsing goes wrong.
4. Agree with your team before moving parsing into a separate worker; it changes deployment.

Questions to bring to the team: How many days from a security release to our production? Do we limit size and type before parsing? Does the worker that opens uploads need the database password?

## 5 · Check yourself

1. What is a buffer overflow? **Writing or reading past the end of the memory set aside for some data.**
2. What is a use after free? **Using memory after it has been handed back and may belong to something else.**
3. Why can a Python service still have memory bugs? **Its interpreter and many libraries are compiled C or C++ code that handles your inputs.**
4. What is the first thing a team can do about them? **Keep the runtime, images and dependencies updated.**
5. What does isolating a parser gain? **If it is taken over, it reaches less: no secrets, no network, limited resources.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), list the native libraries that read untrusted files in your service, how you learn about their security releases and what the parsing process can reach, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- CISA and NSA, Memory Safe Languages: Reducing Vulnerabilities in Modern Software Development, 24 June 2025: https://www.cisa.gov/resources-tools/resources/memory-safe-languages-reducing-vulnerabilities-modern-software-development (checked 2026-12-22).
- MITRE CWE-787 (out-of-bounds write) and CWE-416 (use after free): https://cwe.mitre.org/

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Picture a row of mailboxes with no walls between them. Eight are yours. Push in twelve letters and the last four land in your neighbour's box. Nothing stops you, and your neighbour now reads your letters as their own.

A program's memory is that row. A buffer is a stretch set aside for some data. A buffer overflow is writing or reading past its end, so you change or leak whatever is next door. A use after free is keeping your hotel key after checking out, then using the room when someone else is in it. In C and C++ the programmer has to prevent both by hand, and one mistake can crash a program, leak data or let an attacker run code. Both are failures of memory safety, the promise that a program only touches memory it's allowed to, while it's allowed to.

Python, Java, JavaScript, Go and Rust check this for you. Ask a Python bytearray for a position that doesn't exist and you get an error. Rust does it without a garbage collector, so it now does work that C used to own. These languages still have escape hatches, such as unsafe blocks, and they don't fix the other bugs in this module.

So why should a Python or Node team care? Because your service isn't only your language. The interpreter is largely compiled code, and so are many image libraries, compressors, parsers and database engines. When a user uploads a picture, their bytes may be read by C code. A package with compiled parts is called a native extension. The safe language on top doesn't protect what's underneath. The risk is highest where compiled code reads untrusted input in a complicated format, like images, documents, archives and media.

You'll rarely fix these bugs yourself, but you can limit them. Update the runtime, base image and dependencies. Accept only formats you need, with size limits. Parse risky files in a separate process with no secrets and no network. Give it little memory and a time limit. Prefer memory-safe languages for new parsers. And if you write native code, test it with sanitizers and fuzzing.

In the exercise you overflow a pretend slot in a bytearray, then add the bounds check. Afterwards, list which compiled libraries read your users' files, and how you hear about their security fixes.

</details>
