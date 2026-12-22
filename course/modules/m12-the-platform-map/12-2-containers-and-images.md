# Lesson 12.2 · Containers and images

**Covers:** what an image and a container are, for security purposes; three mistakes in a Dockerfile (a moving base tag, running as root, copying the whole folder); the fixes (a version tag and how to add a digest, a `USER` with a numeric ID, a `.dockerignore`); checking the file with Trivy and judging what is left. **Does not cover:** how to write and build Dockerfiles ([Docker course, Lesson 6.3](https://naguipinetta.github.io/docker-course/learn/modules/m06-building-images/6-3-build-context-and-dockerignore)), the non-root user in depth ([Docker course, Lesson 7.2](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-2-running-as-a-non-root-user)), pinning base images and packages ([Docker course, Lesson 7.4](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-4-pinning-base-images-and-dependencies)), or scanning images in CI ([Lesson 11.4](../m11-ci-security-gates/11-4-dependency-secret-and-image-scanning-in-ci.md)).

## 1 · The idea

An **image** is a packed box: an operating system's files, a language runtime, your code. A **container** is a running copy of that box. Whatever is in the box travels with it to every machine that opens it, including things you did not mean to pack. The recipe for the box is the **Dockerfile**.

Here is the one in helpdesk-lab, without its comments:

```dockerfile
FROM python:latest
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
EXPOSE 5050
CMD ["python", "app.py"]
```

It has three security mistakes.

**A moving tag.** A **tag** is a name the publisher can point at a new image at any time. `latest` does not even say which Python you get. A build today and a build next month may differ, and nothing in your repository shows why. Name a version, such as `python:3.15-slim-trixie`. To go further, add a **digest**: `sha256:` and 64 hexadecimal characters that fingerprint the content, so the reference cannot point anywhere else. Get it from your own computer or the registry, never by copying one from a page:

```bash
docker buildx imagetools inspect python:3.15-slim-trixie
```

Then write the tag, `@` and the digest on the `FROM` line. A made-up placeholder digest does not build. A pin also stops security fixes until somebody moves it, so agree who does that and how often.

**Root.** With no `USER` line, and a base that sets none, the service runs as **root**, the all-powerful user. If an attacker gets the app to run a command, it runs as root inside the container, and any way out of the container starts from a stronger position. The fix is a `USER` line with a numeric ID, such as `USER 10001:10001`. A number lets a cluster confirm it is not zero (Lesson 12.3). The user must then be given the few folders the service writes.

**The whole folder.** `COPY . .` copies everything next to the Dockerfile: the Git history, your virtual environment, a local database with real rows, a forgotten key file. A file in an image can be read by anyone who can pull it. A **`.dockerignore`** file lists what Docker must leave out of the build.

Here is the fixed pair. The lab writes its database and log to one folder, and uploads to `attachments/`, so those two belong to the new user and the code stays read-only for it:

```dockerfile
FROM python:3.15-slim-trixie
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir /data && chown 10001:10001 /data /app/attachments
USER 10001:10001
EXPOSE 5050
CMD ["python", "app.py", "--db", "/data/helpdesk.db"]
```

This course scans that file and never builds it, so build and test a change like this before you rely on it on your own service. The lab also listens only on loopback, so a published container port would not reach it.

**Trivy** can read a Dockerfile as text and report settings like these. It does not build anything. That also limits it: a configuration scan says nothing about known vulnerabilities in the packages inside an image, which needs an image scan.

## 2 · Why it matters

- **The image is what ships.** A secret copied into it goes to every registry and machine that holds it.
- **Root makes the next bug worse.** A command injection (Lesson 7.3) in a non-root container reaches less.
- **A repeatable build can be reviewed.** When the base changes, it should arrive as a change somebody approved.
- **The fixes are a few lines.** The cost is real but small: folders to hand to the user, and a pin to keep current.

## 3 · Try it

Twenty minutes, on the lab folder. You will not build or pull any image: the lab is for scanning only.

1. Scan the Dockerfile:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs trivy-config --only Dockerfile
```

2. Open `Dockerfile` in your editor. Read it and guess which line causes each finding.
3. Replace everything below the comment lines with the fixed version from section 1.
4. Create `.dockerignore` next to the Dockerfile with these lines. `**/` means "at any depth":

```text
.git
.github
.venv
.check
**/__pycache__
*.db
*.log
jar.txt
*.pickle
archive-*.tar.gz
deploy
```

5. Scan again, then check your work:

```bash
node ~/security-course/practice/scan.mjs trivy-config --only Dockerfile
node ~/security-course/practice/check.mjs 12.2
```

6. Commit in the lab's repository:

```bash
git add Dockerfile .dockerignore
git commit -m "Pin the base version, run as non-root, narrow the build context"
```

**What you should see:** (1) Three findings:

```text
Dockerfile  DS-0001 MEDIUM  ':latest' tag used
Dockerfile  DS-0002 HIGH  Image user should not be 'root'
Dockerfile  DS-0026 LOW  No HEALTHCHECK defined
```

(2) `FROM` causes the first, the missing `USER` the second, and the missing `HEALTHCHECK` the third. Nothing flags `COPY . .`, so the scanner is not the whole review. (5) One finding is left, `DS-0026`. A **health check** tells Docker whether the service answers; it is about availability, not access, so we accept it for a scan-only lab. Then three ✓ lines and `3 of 3 checks pass.` (6) Two files changed.

## 4 · On your service

Read-only first.

1. Scan your repository: `node ~/security-course/practice/scan.mjs trivy-config <path to your repository>`. It reads files only.
2. Check the build context: is there a `.dockerignore`, and does it leave out `.git`, local environments, databases and `.env` files?
3. See which user a running container uses: `docker exec <container> id`. Do this on your own machine or a test system; on shared systems, agree with your team first.
4. If a secret was ever copied into a pushed image, rotate it ([Lesson 9.4](../m09-secrets/9-4-rotation-and-revocation.md)). Deleting the file in a later layer does not remove it.

A change to the user can break writes to files and volumes, so test it before production, and agree with your team first. Questions to bring to the team: Who moves our base image forward, and how often? Which of our images run as root, and why?

## 5 · Check yourself

1. Why is `latest` risky in a `FROM` line? **The publisher can point it at a different image, so the same file can build something else tomorrow.**
2. What does a digest add to a version tag? **It names the exact content, so it cannot move; the price is that fixes arrive only when someone updates it.**
3. Why give `USER` a number rather than a name? **Tools and clusters can tell from a number that it is not root.**
4. What does `.dockerignore` protect against that Trivy did not report? **`COPY . .` carrying the Git history, local databases or key files into the image.**
5. Your Dockerfile scan is clean. Are the packages in the image free of known vulnerabilities? **Unknown. A configuration scan reads the file; you need an image or dependency scan for that.**

## 6 · Record note

In section 12 of your [Security record](../../kit/security-record.md), write one row for your images: the base and how it is pinned, the user each service runs as, who updates the base, and the scan that checks it. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-190, Application Container Security Guide (September 2017): https://csrc.nist.gov/pubs/sp/800/190/final (checked 2026-12-22).
- Trivy, misconfiguration scanning: https://trivy.dev/
- Docker course, Lessons 6.3, 7.2 and 7.4, linked above.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

An image is a packed box: system files, a runtime and your code. A container is a running copy. Whatever you packed goes everywhere the box goes, including things you didn't mean to pack. The recipe is the Dockerfile.

The one in our lab has three mistakes. First, it starts from Python's latest tag. A tag is a name the publisher can move, so the same file can build something different next month. Name a version instead, so that a change of Python arrives as an edit you can review. If you want the reference to be unable to move, add a digest, a fingerprint of the content, that you read from your own computer or the registry. Then somebody has to move it forward, or security fixes never arrive.

Second, there's no user line, so the service runs as root. If an attacker gets it to run a command, that command is root inside the container, and any way out of the container starts from a stronger position. Add a user line with a number, ten thousand and one in our case, and give that user only the folders the service writes.

Third, it copies the whole folder. That can carry the Git history, a local database or a key file into the image, where anyone who pulls it can read them. A dockerignore file lists what to leave out.

In the exercise you scan the Dockerfile with Trivy. It reports the latest tag, the root user and a missing health check. It says nothing about copying the whole folder, so a scanner isn't the whole review. You fix the file, add the ignore file and scan again. One low finding is left, the health check, which is about availability, so we accept it here. Then the checker passes three of three.

Remember what this scan can't see. It reads the recipe, not the packages inside the finished image. Known vulnerabilities in those need a separate scan.

On your own service, check the ignore file, find out which user each container runs as, and agree who updates the base image and how often. Changing the user can break writes to files, so test it before production. And if a secret was ever copied into a pushed image, rotate it, because deleting the file later doesn't remove it.

</details>
