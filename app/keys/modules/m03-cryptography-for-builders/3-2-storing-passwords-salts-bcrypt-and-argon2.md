# Key points · 3.2 Storing passwords

## What this lesson covers
at: why a service stores a password hash and never the password
Password hashes, salts, slow functions and their current parameters, the lab's stored format, and upgrading old hashes.

## Hashes and copied databases
at: A cloakroom does not need to know
Store a one-way **password hash**, not the password. A copied database lets an attacker guess offline, as fast as their hardware and your function allow.

## Salt and slowness
at: **A salt** is a random value
A per-user random **salt** makes each account a separate problem. A **password hashing function** is deliberately slow, and the better ones memory-hungry.

## Which function
at: **Argon2id** is the preferred choice
Argon2id first (19 MiB, t=2, p=1 minimum), then scrypt; bcrypt for existing systems (72-byte limit); PBKDF2 with 600,000+ iterations for FIPS-140.

## The lab's format
at: A stored value looks like this
`scrypt:32768:8:1$salt$hash` keeps the parameters, so cost can rise later. This default is below the OWASP minimum: check your library's.

## Comparing and upgrading
at: Use the library's verify function
Use the library's verify, or `hmac.compare_digest`. Upgrade old hashes by rehashing at the next successful sign-in.

## Why slow
at: **Slowness** is the second thing
Fast hashes such as SHA-256 let attackers try billions of guesses. Password hashing functions cost time and memory on purpose.

## Upgrading old hashes
at: You can't rehash what you don't have
You only have the password at sign-in: if the stored parameters are old, rehash then and save.

## Why it matters
at: Databases get copied
The hash function decides what a leak costs users who reuse passwords. Slow hashing costs you too, so limit sign-in attempts.

## On your service
at: Find where passwords are stored
Find the function and parameters, or the provider. Never copy real hashes. Agree a migration with the team before touching accounts.
