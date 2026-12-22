# Key points · 8.2 Insecure deserialisation

## What this lesson covers
at: what serialisation and deserialisation are
Turning bytes back into objects, why some formats can run code while being read, a harmless proof with `pickle`, and the fix: data-only formats with validation.

## Data or instructions
at: Imagine two kinds of parcel
JSON carries **data**. Formats like `pickle` carry instructions for rebuilding objects, which can call functions. The lab loads a partner's export with `pickle.load`.

## The harmless proof
at: The file comes from someone else
`__reduce__` names a function and arguments, and the loader calls it. A printed word proves that a file can run code with your program's rights.

## The fix
at: The code runs **during** the load
Checking afterwards is too late, and files can't be reliably inspected. Use JSON, then validate size, shape, fields, types and allowed values. Refuse the whole file on a bad item.

## Other languages
at: **The same trap elsewhere.**
Java serialisation, PHP `unserialize`, Ruby `Marshal`, object-building YAML loaders, type-naming JSON and some model files. A signature does not make instructions safe.

## Why it matters
at: It can mean running the attacker's code
It can give an attacker the program's whole access, from one short line in an import tool, cache or queue. CWE-502 sits under A08 in the OWASP Top 10:2025.

## On your service
at: Search your code for readers that can build objects
Find object-building readers, then ask who can write their bytes. Check job and cache settings, and plan format changes with the team.
