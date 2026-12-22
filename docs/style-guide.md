# Style guide

Read this before writing any page. The exemplar is
[Lesson 7.2](../course/modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection.md), with its keys
file `app/keys/modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection.md`, its exercise
`exercises/modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection/1-build-a-safe-search.md` and
its checks in `app/src/lib/check/modules/m07.js`. Copy their shape.

## Voice
- Plain English. Short sentences. Define every technical word the first time it appears in a lesson.
- The learners build and run software. They read code; they have no security training. Show the mechanism,
  then name it.
- Honest about trade-offs: say what each control costs and what it does not stop. Never "always" or "never"
  unless it is true.
- **Defensive first.** An attack appears only to explain why the fix works and to write the test that keeps it
  fixed, and only against helpdesk-lab on 127.0.0.1. No payload lists, no evasion, no third-party targets. Every
  page with an offensive step links the rules of engagement (Lesson 0.2).
- No invented facts. Example names, numbers and data say "for example" or "sample". The learner's service is
  never described as if we knew it: say "your service", and ask questions instead.
- Vendor and tool names are fine where a command or a pinned version needs them; the "As of December 2026"
  facts go in the Sources block with the date checked.
- Text is original. roadmap.sh gave topic names only; never copy it or any other source (OWASP checklists
  included). Credit sources in the Sources block.

## Link, don't repeat
- When a topic belongs to another course (see the reuse map in `docs/curriculum.md`), give one or two sentences
  of what the learner needs here, then link the lesson by its Pages URL:
  `https://naguipinetta.github.io/<repo>/learn/modules/<module>/<lesson-file-without-.md>`.
- Put these pointers in the **Does not cover** line and at the point of use. Never re-teach the other course's
  content.
- Links inside this course are relative `.md` links. `npm test` fails on a relative link outside the outline and
  lists sibling links whose pages are not written yet.

## Lesson page template
```
# Lesson N.M · Title

**Covers:** ... **Does not cover:** ... (each pointer names the lesson or course that does, as a link)

## 1 · The idea
## 2 · Why it matters
## 3 · Try it
## 4 · On your service
## 5 · Check yourself
## 6 · Record note

<details>

<summary>Sources and further reading</summary>

- ...

All text, code and examples in this lesson are original. roadmap.sh (...) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

...

</details>
```
- Length: sections 1 to 6 together about 1,000 to 1,600 words. Video script 350 to 550 words.
- **1 · The idea**: an everyday picture first, then the real mechanism shown on helpdesk-lab code or output.
  Bold the terms being defined. Code blocks are real code from the lab or original snippets. Never raw Mermaid;
  diagrams follow the course-diagrams skill.
- **2 · Why it matters**: 2 to 4 bullets, each starting with a bold short claim.
- **3 · Try it**: 10 to 25 minutes against helpdesk-lab or the practice repo. Numbered steps, commands in fenced
  `bash` blocks, one command per line, no `$` prompt, paths under `~/security-practice/` and
  `~/security-course/`. Then a paragraph that starts exactly with `**What you should see:**` and gives the
  expected output for each step, numbered to match, copied from a real run (trim long output; say where the
  learner's line numbers or IDs may differ). The last steps are the check command and a commit.
- **4 · On your service**: the same idea applied safely to the learner's service. Read-only first. Anything that
  changes shared systems is "agree with your team first". End with "Questions to bring to the team".
- **5 · Check yourself**: 4 or 5 numbered questions, each on one line, each followed on the same line by its
  answer in bold: `1. Question? **Answer.**` (the app parses exactly this shape).
- **6 · Record note**: one instruction that tells the learner what to write in which section of the
  [Security record](../course/kit/security-record.md) (section number = module number), marked decided,
  guess (?) or open.
- The heading words "Try it", "Check yourself" and "Record note" are exact: the app turns them into special cards.

## Checks for every hands-on step
- **Browser card** (`modules/mNN.js` → `browser`): a validator from `validators.js` with `args`, a `sample` that
  passes and a `wrong` that fails. A spot-the-bug card sets `code` to the snippet, word for word as in the lesson.
- **Python exercise** (`exercises/<lesson path>/<n>-<name>.md`): starter, hidden tests, solution, at least one
  wrong answer with `# expect:`. Standard library only (Pyodide).
- **Local check** (`modules/mNN.js` → `local`): one fact per check, a hint naming the step to redo, and `good`
  and `bad` fixtures built with `fx.setup`/`fx.replace`. Scanners through `ctx.semgrep()` etc.; HTTP only
  through `ctx.lab()`.
- Lessons end Try it with `node ~/security-course/practice/check.mjs N.M` when a local check exists.

## Module README template
```
# Module N · Title

One or two sentences: what this module is about.

| | Page | Time |
|---|---|---|
| N.1 | [Title](N-1-slug.md) | 20 min |
...

**By the end of this module** you can ...

**Adds to the security kit:** the [tool](../../kit/<stem>.md).

## Milestone: use it at work

- **At work you can now:** one line.
- **Tool:** [name](../../kit/<stem>.md), saved in your service's repo as `<path>`.
- **Security record:** section N, what it now holds.
- **Done when:** 3 to 5 checkboxes a lead can review in 15 minutes.

**Team session (optional, about an hour):** what to do together.
```

## Kit tool page template (`course/kit/<stem>.md`)
- Title, then **Question it answers:**, which module builds it, where it lands in the service's repo, which
  section of the Security record it fills.
- The tool itself: a checklist, a fill-in table (answer column plus decided, guess (?) or open), or a ready file
  in a fenced block. Ready files are also saved under `course/kit/files/` at the path they take in a repo.
- "Done when" (the same checks as the module milestone).

## Keys files (`app/keys/<same path as the lesson>.md`)
The app shows each lesson as short key-point cards. Format, exactly:
```
# Key points · N.M Title

## What this lesson covers
at: <a phrase copied word for word from the Covers line>
One to three short lines, max 60 words.

## <Key title>
at: <a phrase copied word for word from the passage this key summarises>
...
```
Rules (checked by `npm test`): every reading card of the lesson must contain the `at:` phrase of at least one
key; each `at:` phrase must appear in exactly one reading card; max 60 words per key; at least 3 keys. Reading
cards are the lesson split at `##` headings and then into pieces of about 150 words. "Try it", "Check yourself"
and "Record note" are not reading cards and need no keys.
