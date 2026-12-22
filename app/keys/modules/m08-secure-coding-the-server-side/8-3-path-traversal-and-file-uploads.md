# Key points · 8.3 Path traversal and file uploads

## What this lesson covers
at: how a file name can walk out of a folder
Names that walk out of a folder, the download fix, upload rules, and what none of these cover: who may read a file.

## Names are directions
at: A cloakroom attendant has one rack
`..` means the folder above, and a leading `/` replaces the path. **Path traversal** uses a user's name to open files you never offered.

## Resolve and contain
at: **The download fix.** Do not look for bad characters
Resolve the final path and require it inside your folder. Don't strip characters. Better: take an ID. Uploads that keep the client's name have the same flaw.

## Upload rules
at: The name is just text that the client chose
The server chooses the name. Allow few types and check content, limit size, store where nothing runs, serve with a fixed type and `nosniff`.

## Containment is not access control
at: For files that other people will open
Scan shared files if needed and update parsing libraries. A file inside the folder can still be someone else's: store an owner and check it.

## Why it matters
at: Traversal reads what you never offered
Traversal reads secrets, and uploads can replace code. CWE-22 is part of A01 in the OWASP Top 10:2025.

## On your service
at: Search for every place a request value becomes part of a path
Find request values in paths, record upload names, types, limits and storage, look for the owner check, and treat archive entry names with the same care.
