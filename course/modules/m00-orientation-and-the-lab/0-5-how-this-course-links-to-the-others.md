# Lesson 0.5 · How this course links to the others

**Covers:** why security is spread over many subjects; which sibling course teaches which part; how to read a "Does not cover" line; choosing your own route through the modules; when to follow a link and when to keep going. **Does not cover:** the content of those courses; the security map of your platform, which you draw in [Module 12](../m12-the-platform-map/README.md).

## 1 · The idea

A house isn't made safe by one person. The electrician fits a breaker, the plumber a valve, the carpenter a lock. Someone still has to walk through the finished house and ask whether it all adds up: is there a smoke alarm on every floor, and does the back door close?

Software is the same. A safe container image is a Docker skill. A narrow cloud permission is an AWS skill. A good token is an API design skill. This course is the walk through the house. It teaches the parts that sit between the trades, and it sends you to the other courses for the rest.

**Why link instead of repeat?** A topic explained in two places drifts apart. One page gets corrected and the other doesn't. So each topic has one home, and the other courses point at it.

**The map.** These are the courses in the same series, with the security part each one owns:

| Course | Go there for | You use it here in |
|---|---|---|
| API Design | [Signing in, tokens and keys](https://naguipinetta.github.io/api-design-course/learn/modules/m06-authentication/6-1-basic-auth-and-sessions), and [who may do what](https://naguipinetta.github.io/api-design-course/learn/modules/m07-authorization/7-1-authentication-is-not-authorization) | Modules 5, 6 |
| Working with data | [Roles and privileges in a database](https://naguipinetta.github.io/data-course/learn/modules/m11-postgres-security/11-1-roles-and-privileges) | Module 7 |
| Git and GitHub | [GitHub's security features](https://naguipinetta.github.io/git-github-course/learn/modules/m14-more-github-features/14-1-security-features) | Modules 9 to 11 |
| Docker | [Scanning images](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-5-scanning-images-and-reading-the-report) | Modules 11, 12 |
| AWS | [Shared responsibility](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-2-the-shared-responsibility-model) and [least privilege in practice](https://naguipinetta.github.io/aws-course/learn/modules/m02-iam-access-control/2-8-least-privilege-in-practice) | Modules 5, 12 |

You don't need any of them first. Each lesson here gives you the two or three sentences you need to go on, then offers the link. The pages there are written in the same style, with their own practice.

The platform and the newer subjects have their own homes too:

| Course | Go there for | You use it here in |
|---|---|---|
| Linux | [File permissions](https://naguipinetta.github.io/linux-course/learn/modules/m04-working-with-files/4-1-permissions-read-write-and-execute) | Modules 12, 13 |
| Running services in production | [Access control in a cluster](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/6-1-rbac-and-service-accounts) and [a threat model for secrets](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-1-a-threat-model-for-secrets) | Modules 9, 12, 15 |
| System Design | [Security monitoring](https://naguipinetta.github.io/system-design-course/learn/modules/m09-monitoring/9-3-security-monitoring) | Module 13 |
| AI Engineering | [Threat modelling for AI apps](https://naguipinetta.github.io/ai-engineering-course/learn/modules/m06-reliable-ai-systems/6-7-threat-modeling-for-llm-apps-and-agents) | Module 16 |
| AI Agents | [The lethal trifecta](https://naguipinetta.github.io/ai-agents-course/learn/modules/m14-security-and-ethics/14-2-the-lethal-trifecta) | Module 16 |

**What only this course teaches.** Threat modelling, attacking your own code in a lab and fixing it, supply-chain checks, security gates in a build pipeline, detection rules, and running an incident. Those are the walls between the trades.

**Reading a lesson's first lines.** Each lesson starts with "Covers" and "Does not cover". The second part is a signpost: each item names the lesson or course that does teach it. Read it before you search the web.

**Choosing a route.** The modules build on each other, but you can enter from where you work:

- **You write APIs:** Modules 0, 4, 6, 7, 8, then 5.
- **You run the platform:** Modules 0, 2, 4, 9, 10, 11, 12, then 13.
- **You lead a small team:** Modules 0, 1, 4, 14, 15, 17, then the kit tools of the others.

All three start with Module 0 and pass through Module 4. The threat model tells you which of the remaining modules matter most for your service.

**When to follow a link.** Follow it when you can't do the "On your service" step without it. Otherwise keep going and note it for later. A course full of links can turn into an afternoon of open tabs.

## 2 · Why it matters

- **Gaps appear between specialists.** Each part can be well built, and the join between two of them can still be wide open.
- **You already know more than you think.** If you have done one of the other courses, you have done part of this one.
- **Your team is the same shape.** Knowing who owns which part is the first step of any security plan.

## 3 · Try it

Fifteen minutes, no lab needed. You plan your route.

1. List this course's modules in the terminal:

```bash
grep -E "^## Module" ~/security-course/docs/outline.md
```

2. Pick the route above that is closest to your job. Write its modules in order.

3. For each module on your route, look at the map and mark the sibling course you already know. Circle one you don't.

4. Open one lesson outside your comfort zone and read only its "Covers" and "Does not cover" lines:

```bash
sed -n 3p ~/security-course/course/modules/m07-secure-coding-injection-and-the-browser/7-2-sql-injection.md
```

5. Do the code card in this lesson. It writes a small function that finds which topics on a list have no owner.

**What you should see:** (1) Eighteen lines, from Module 0 to Module 17. (4) One paragraph. SQL injection is covered there, and the database's own defences belong to the Working with data course. The line tells you both. (5) The function returns the topics nobody owns, in the order they were listed, and an empty list when every topic has an owner. You'll do the same by hand for your service in the next step, and the result is usually longer than people expect.

## 4 · On your service

Draw the same map for your team. It takes ten minutes and no tools.

1. Write these nine topics in a column: sign-in, access rules, database, secrets, dependencies, build pipeline, servers or cloud account, logs and alerts, incidents.
2. Next to each one, write the name of the person who would answer a question about it tomorrow.
3. Leave a gap where you have no name. Don't fill it with "the team".
4. Show the list to one colleague and ask them to correct it.

Questions to bring to the team: Which topic has no name? Which name appears too often, and what happens when that person is away? Where do two owners meet, and who checks the join?

## 5 · Check yourself

1. Why does each topic have one home in the series? **Two copies drift apart: one gets corrected and the other doesn't.**
2. What is the "Does not cover" line for? **It points to the lesson or course that teaches each missing topic.**
3. Which module do all three routes share after Module 0? **Module 4, threat modelling, because it tells you which other modules matter most for your service.**
4. When should you follow a link to another course? **When you can't do the "On your service" step without it.**
5. Why is "the team" a poor answer to "who owns this"? **A question needs one person who will answer it; a topic owned by everybody is often looked after by nobody.**

## 6 · Record note

In section 0 of your [Security record](../../kit/security-record.md), write the nine topics with one name each. Mark a topic without a name as **open**, and write who will find an owner.

<details>

<summary>Sources and further reading</summary>

- The reuse map in `docs/curriculum.md` in the course repository.
- The full outline: `docs/outline.md`.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A house isn't made safe by one person. The electrician fits a breaker, the plumber a valve, the carpenter a lock. Someone still has to walk through the finished house and ask whether it all adds up. Is there a smoke alarm on every floor? Does the back door close?

Software is the same. A safe container image is a Docker skill. A narrow cloud permission is an AWS skill. A good token is an API design skill. This course is the walk through the house. It teaches the parts that sit between the trades, and it sends you to the other courses for the rest.

Why link instead of repeat? Because a topic explained in two places drifts apart. One page gets corrected, and the other doesn't. So each topic has one home.

There are ten sibling courses on the map. API Design covers signing in, and who may do what. Working with data covers roles in a database. Git and GitHub, Docker, AWS, Linux, and Running services in production each own a piece of the platform. System Design covers security monitoring. And two courses on AI cover what changes when your service calls a model.

You don't need any of them first. Each lesson here gives you the two or three sentences you need to go on, and then offers the link.

And what only this course teaches? Threat modelling. Attacking your own code in a lab, and fixing it. Supply-chain checks. Security gates in a build pipeline. Detection rules. And running an incident.

Every lesson starts with two lines: what it covers, and what it doesn't. Read the second one. It's a signpost to the place that does teach the missing topic.

You can choose a route. If you write APIs, go through Modules four, six, seven and eight, then five. If you run the platform, start with networks, then the threat model, then secrets, dependencies, pipelines, platforms and logging. If you lead a small team, take concepts, the threat model, testing, incidents and governance. All of them start with Module zero and pass through Module four, because the threat model tells you which other modules matter most for your service.

When should you follow a link? When you can't do the step on your own service without it. Otherwise note it, and keep going.

Then draw the same map for your team. Nine topics, from sign-in to incidents, and one name next to each. Don't write "the team". Leave the gap where you have no name. That gap is the most useful thing on the page.

</details>
