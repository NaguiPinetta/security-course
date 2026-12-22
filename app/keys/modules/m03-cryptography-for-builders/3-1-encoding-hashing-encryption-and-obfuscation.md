# Key points · 3.1 Encoding, hashing, encryption and obfuscation

## What this lesson covers
at: what separates encoding, hashing, encryption and obfuscation
Four operations that get confused, which can be reversed and by whom, why base64 protects nothing, and reading your own lab cookie.

## Four things to do to a letter
at: Think of four things you can do to a letter
**Encoding** reshapes data with a public rule and no key. **Hashing** makes a fixed-size digest you can't reverse. **Encryption** needs a secret key to undo. **Obfuscation** only slows a reader down.

## Base64 and signed data
at: HTTP Basic authentication sends `name:password` in base64
Base64 reverses in one line. Flask session cookies and signed JWTs are **signed, not encrypted**: their holder can read them. Never put secrets in them.

## Guessing forwards
at: You can't compute backwards from a digest, but you can guess forwards
Hashing a small set, such as phone numbers, hides nothing: hash every value and compare. A XOR with a constant in the same repository is obfuscation.

## Obfuscation smell
at: The "key" 42 sits next to the data
A constant kept next to the data is not a key. Code that "encrypts" with a value from its own repository is only obfuscating.

## Why it matters
at: Base64 in a config file is plain text
Kubernetes Secret values are only base64. Ask of anything "encrypted": which algorithm, and who holds the key?

## On your service
at: Search your code and configuration for `base64`
Label each hit as one of the four. Decode your own test token locally, check "anonymised" hashes, and treat merely encoded secrets as exposed.
