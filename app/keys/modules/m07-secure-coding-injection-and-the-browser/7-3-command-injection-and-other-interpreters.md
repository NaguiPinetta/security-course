# Key points · 7.3 Command injection and other interpreters

## What this lesson covers
at: what command injection is and why a shell makes it possible
Command injection, the argument-list fix, checking values, other interpreters, and a harmless proof on your own machine.

## The shell reads grammar
at: Picture asking a helpful assistant
A shell treats `;`, `|`, `$( )` and friends as grammar. Building its line from user text lets the user write commands. The lab's `archive.py` does that.

## No shell
at: Give the operating system the program and its arguments as a list
Pass a list to `subprocess.run`: no shell reads the line, and `tar` gets one file name.

## Check the value too
at: Without a shell, `tar` still reads its arguments.
A `/`, a `:` or a leading `-` still mean something to a program. Allow only what a label needs.

## Other interpreters
at: The pattern repeats wherever a program reads text as instructions
Templates built from user text, `eval`, LDAP, XPath, headers and language models repeat the mistake. Keep user text as data.

## Spot it in Node
at: A Node handler that exports a report
`exec` runs a string through a shell. Find the line where request text enters it.

## Why it matters
at: The prize is the machine.
Injected commands run with your service's access, often from glue code and nightly jobs. The fix is small.

## On your service
at: Search your code for calls that start programs
List every program start and `eval`. Prefer a library; otherwise an argument list and a checked value.
