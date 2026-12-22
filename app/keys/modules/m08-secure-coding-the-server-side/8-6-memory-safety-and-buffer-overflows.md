# Key points · 8.6 Memory safety and buffer overflows

## What this lesson covers
at: buffer overflow and use after free in plain words
The two classic memory bugs, safe languages, how native code still reaches your service, and what a team can do.

## Buffer overflow
at: Picture a row of numbered mailboxes
Writing or reading past the end of a **buffer** changes or leaks what is next to it.

## Use after free and safe languages
at: A **use after free** is a second classic mistake
Using memory after giving it back. In C and C++ the programmer prevents both by hand. Python, Java, Go, C# and Rust check accesses.

## Your stack has C in it
at: Rust does this without a garbage collector
Safe languages have escape hatches. Interpreters, image tools, parsers and databases are often compiled code that reads your users' bytes.

## What a team can do
at: The risk is highest where compiled code reads
**Update**, accept fewer formats with limits, **isolate** risky parsing, prefer safe languages, and use sanitizers and fuzzing for native code.

## Why it matters
at: A file can be the attack
An upload can reach compiled parsers, packages bring native code silently, and your controls are patching, limits and isolation.

## On your service
at: List the places your service parses files or formats
List parsers and their libraries, how you hear of security releases, and what the parsing process can reach.
