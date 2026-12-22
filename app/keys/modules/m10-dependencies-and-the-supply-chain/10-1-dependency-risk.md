# Key points · 10.1 Dependency risk

## What this lesson covers
at: what a dependency is and why most of your running code
What dependencies are, how they can hurt you, how to judge one before adding it, and how to find who pulls a package in.

## The supply chain
at: Picture a restaurant that buys sauce instead of cooking it
A **dependency** is code someone else wrote that you need. **Transitive** ones arrive because a direct one needs them: in the lab, Flask alone brings six more.

## One choice, many packages
at: You chose one package and got seven
Every package runs with your code's rights. The **dependency graph** shows which line of yours brought each one in.

## Ways it hurts
at: Someone found a bug with security impact and published it
**Known flaw** (scanners find it), **abandoned** (scanners stay silent), **malicious update** (right name, new version) and **install scripts**.

## Install scripts
at: That last one depends on the tool
Python source packages run build code; `--only-binary :all:` refuses them. npm 12 blocks dependency install scripts until approved. Importing still runs code.

## Judge before adding
at: Twenty lines you can read and test
Do you need it, is it the right one, is it looked after, what comes with it, what is its record, may you use it? A score is only a hint.

## Why it matters
at: Software Supply Chain Failures is A03
A03 in OWASP Top 10:2025. You inherit flaws you never chose, the code runs with your rights, and removing a dependency later is hard.

## On your service
at: Count direct and total dependencies
Count direct and total dependencies, judge the three most sensitive, trace one unknown transitive package, and ask who reviews additions.
