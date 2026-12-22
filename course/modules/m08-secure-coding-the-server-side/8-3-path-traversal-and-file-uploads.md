# Lesson 8.3 · Path traversal and file uploads

**Covers:** how a file name can walk out of a folder; the download fix, resolve the path and require it to stay inside; upload rules: the server chooses the name, an allow list of types, a size limit and a place that nothing executes; what these do not cover, such as who may read a file. **Does not cover:** `pathlib` itself (the Python developer course, [Lesson 4.4](https://naguipinetta.github.io/python-developer-course/learn/modules/m04-modules-files-and-regular-expressions/4-4-paths-and-glob)); uploading straight to object storage (the AWS course, [Lesson 6.6](https://naguipinetta.github.io/aws-course/learn/modules/m06-s3-storage/6-6-presigned-urls-for-uploads)); owner checks ([Lesson 8.4](8-4-broken-access-control-in-code.md)).

## 1 · The idea

A cloakroom attendant has one rack. You hand over a ticket that says "rack, hook 12", and you get your coat. Now you hand over a ticket that says "rack, then back out, into the office, the top drawer". An attendant who reads tickets as directions walks into the office.

File systems read names as directions. `..` means "the folder above". **Path traversal** is a name from a user that uses directions, so the program opens a file outside the folder it meant to stay in. The download route in `helpdesk-lab` does this:

```python
path = ATTACHMENTS / request.args.get("name", "")
if not path.is_file():
    abort(404)
return send_file(path, mimetype="text/plain")
```

Ask for `printer.txt` and you get the sample attachment. Ask for `../notes/staff-only.txt` and the joined path goes up one level and into `notes`, a folder users were never offered. With `pathlib`, a name that starts with `/` is worse: it **replaces** the whole path. (In the lab, `lab_guard.py` keeps both inside the lab folder. Your service has no such file.)

**The download fix.** Do not look for bad characters. **Resolve** the path, which means computing the real, final location after every `..` and every symbolic link (a file that points at another place), and then require that location to be inside your folder.

```python
path = (ATTACHMENTS / request.args.get("name", "")).resolve()
if not path.is_relative_to(ATTACHMENTS.resolve()):
    abort(404)
```

Stripping `../` from the text is a guessing game, because names can be encoded or nested in ways you did not think of. Comparing text prefixes also fails: `/srv/files-old` starts with `/srv/files`. Better still, when you can, do not take a file name at all. Take an ID, look up the stored name in your database, and check who owns the row.

**Uploads are the same problem, written to disk.** The lab saves a file under the name the client sent, and accepts any type:

```python
path = ATTACHMENTS / f.filename
f.save(path)
```

The name is just text that the client chose. It can contain directions, so a file can land in another folder or overwrite an existing one. The type can be anything: an HTML page that runs script when your site serves it, or a script file in a folder where the web server executes scripts.

Rules for uploads:

- **The server chooses the name.** For example random hex. Keep the original name only as data, in a database column, and encode it when you show it.
- **An allow list of types,** short enough to explain. Check the extension, and check the content too where you can. The header that says "this is an image" comes from the client and proves nothing.
- **A size limit,** so one request cannot fill the disk.
- **Store it where nothing runs it,** outside the folder your web server serves. Object storage with public access off is a good choice.
- **Serve it as a download** or with a fixed content type and the `X-Content-Type-Options: nosniff` header ([Lesson 6.5](../m06-api-security/6-5-security-headers-and-cors.md)), so a browser does not guess a more dangerous type.

For files that other people will open, such as documents between customers, you may also need a malware scanner. Image and document libraries have had serious bugs, so keep them updated ([Lesson 8.6](8-6-memory-safety-and-buffer-overflows.md)).

**What this does not fix.** A file that stays inside the folder can still belong to someone else. In the lab, any signed-in user can download any attachment if they know its name. A random name makes guessing hard, and it is not an access check. A real service stores an owner with each file and checks it on every download.

## 2 · Why it matters

- **Traversal reads what you never offered:** configuration files, keys, other customers' data.
- **Writing is worse than reading.** An upload that chooses its own path can replace code or configuration.
- **It is well known and still found.** CWE-22 is part of A01 Broken Access Control in the OWASP Top 10:2025.
- **Upload features invite it.** Attachments, avatars and imports all take a name and bytes from strangers.

## 3 · Try it

Twenty minutes, on your own lab only, under your [rules of engagement](../m00-orientation-and-the-lab/0-2-rules-of-engagement-test-only-what-you-own.md). Use two terminals.

1. Start the lab in the first terminal:

```bash
cd ~/security-practice/helpdesk-lab
.venv/bin/python app.py
```

2. In the second, sign in and read the CSRF token (empty if you have not done [Lesson 7.5](../m07-secure-coding-injection-and-the-browser/7-5-cross-site-request-forgery-csrf.md)):

```bash
cd ~/security-practice/helpdesk-lab
curl -s -c jar.txt -b jar.txt -d name=alice -d password=alice-practice-pw http://127.0.0.1:5050/login
TOKEN=$(curl -s -c jar.txt -b jar.txt http://127.0.0.1:5050/ | grep -o 'name="csrf_token" value="[^"]*"' | head -1 | cut -d'"' -f4)
```

3. Download the sample attachment, then a file outside the folder:

```bash
curl -s -b jar.txt "http://127.0.0.1:5050/attachments?name=printer.txt"
curl -s -b jar.txt "http://127.0.0.1:5050/attachments?name=../notes/staff-only.txt"
```

4. Make two harmless files and upload them, one with a name that walks into `notes`:

```bash
printf 'harmless probe\n' > probe.txt
printf '<p>harmless probe</p>\n' > probe.html
curl -s -b jar.txt -F "csrf_token=$TOKEN" -F "file=@probe.txt;filename=../notes/probe.txt" http://127.0.0.1:5050/attachments
curl -s -b jar.txt -F "csrf_token=$TOKEN" -F "file=@probe.html" http://127.0.0.1:5050/attachments
ls notes attachments
```

5. Fix the download in `app.py`. Replace the line `path = ATTACHMENTS / request.args.get("name", "")` with:

```python
        path = (ATTACHMENTS / request.args.get("name", "")).resolve()
        if not path.is_relative_to(ATTACHMENTS.resolve()):
            abort(404)
```

6. Fix the upload. Replace everything from `path = ATTACHMENTS / f.filename` down to the `return` line of that function with:

```python
        ext = Path(f.filename).suffix.lower()
        if ext not in (".txt", ".log"):
            abort(400, "only .txt and .log files are accepted")
        data = f.read(1_000_001)
        if len(data) > 1_000_000 or b"\0" in data:
            abort(400, "the file is too large or is not text")
        name = secrets.token_hex(8) + ext
        path = ATTACHMENTS / name
        lab_guard.check_path(path, HERE)  # lab safety: never leaves the lab folder
        path.write_bytes(data)
        return jsonify(ok=True, name=name), 201
```

7. Restart the lab, sign in again (step 2), and repeat steps 3 and 4.

8. Check, then commit:

```bash
node ~/security-course/practice/check.mjs 8.3
git commit -am "Keep downloads inside attachments, server names uploads"
```

**What you should see:** (2) `{"ok":true,"user":"alice"}`. (3) `Sample attachment: the printer by the kitchen, tray 2.` and then `Sample staff-only note: the spare key is in the blue box. (Practice data)`. (4) `{"name":"../notes/probe.txt","ok":true}` and `{"name":"probe.html","ok":true}`. The listing shows `probe.txt` inside `notes` and `probe.html` inside `attachments`. (7) The printer file still downloads. The staff note now gives a "404 Not Found" page. The first upload succeeds with a random name such as `{"name":"925f82b5fd6573fa.txt","ok":true}`, inside `attachments`. The HTML upload gives a "400 Bad Request" page. The files from step 4 are still there: a fix does not clean up what already happened. (8) Five ✓ lines and `5 of 5 checks pass.` The checker uploads small probe files of its own, which stay as untracked files in your lab.

## 4 · On your service

Read-only first.

1. Search for every place a request value becomes part of a path or an object-storage key: downloads, exports, templates, log viewers, unpacking of archives.
2. For uploads, write down who chooses the name, the allowed types, the size limit, where files are stored, and whether that place can execute them.
3. For downloads, find the line that checks the file belongs to this user. If there is none, that is a finding.
4. Unpacking a zip or tar file from a user needs the same care: names inside the archive can contain `..`. Use a library call that refuses them, and test it.

Questions to bring to the team: Where do uploaded files live, and can anything there run? Which download checks only "signed in"? What happens to old files that were saved under client names?

## 5 · Check yourself

1. Why resolve the path before checking it? **The check must see the real final location, after `..` and symbolic links.**
2. Why is removing `../` from the input a weak fix? **It guesses at bad inputs; other forms get through, while a containment check tests the result.**
3. Why should the server choose the name of an upload? **A client's name can carry directions and can overwrite files; a server's name cannot.**
4. Does a random file name replace an access check? **No. Anyone who learns the name can still fetch the file.**

## 6 · Record note

In section 8 of your [Security record](../../kit/security-record.md), write one line each for your uploads and downloads: who chooses names, allowed types and size, where files live, and which check ties a file to its owner, marked decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- OWASP Cheat Sheet Series, File Upload: https://cheatsheetseries.owasp.org/
- MITRE CWE-22, Path Traversal, and CWE-434, Unrestricted Upload of File with Dangerous Type: https://cwe.mitre.org/
- Python documentation, `pathlib`, `resolve` and `is_relative_to`: https://docs.python.org/3/library/pathlib.html
- OWASP Top 10:2025, A01 Broken Access Control: https://owasp.org/Top10/2025/ (checked 2026-12-22).

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

A cloakroom attendant takes your ticket: rack, hook twelve. You get your coat. Then you hand over a ticket that says, leave the rack, go into the office, open the top drawer. An attendant who treats tickets as directions walks into the office.

File systems treat names as directions. Two dots mean the folder above. Path traversal is a user's file name that uses those directions to reach a file you never offered.

Our lab's download route joins your name onto the attachments folder. Ask for the printer file and you get it. Ask for two dots, slash, notes, slash, the staff file, and you get a staff note. Nobody meant users to see that folder. A name that starts with a slash replaces the whole path.

The fix is not to hunt for bad characters. Resolve the path, so you see where it really ends up, then require that place to be inside your folder. Removing dots and slashes from the text is a guessing game, and comparing the start of two paths as text fails too. Better still, take an ID and look the name up yourself.

Uploads are the same problem, written to disk. The lab saves your file under your name, with any type. So a file can land in another folder, or be a web page that runs script. It can also overwrite a file that was already there.

The rules are short. The server chooses the name. Only listed types are accepted, and you check the content where you can. There's a size limit. Files are stored where nothing executes them, and served with a fixed type. The header that claims a file is an image comes from the client, so it proves nothing.

In the lab, the upload fix accepts only text and log files, up to a million bytes, and names each one with random characters. After the restart, the printer file still downloads, the staff note is not found, and the web page upload is refused.

One thing these rules don't do: decide who may read a file. In the lab, any signed-in user can fetch any attachment whose name they know. A random name is hard to guess, but it isn't an access check. Store an owner with each file and check it.

Then look at your own downloads and uploads, and write down who chooses the names.

</details>
