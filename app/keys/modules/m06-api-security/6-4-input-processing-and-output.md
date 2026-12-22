# Key points · 6.4 Input, processing and output

## What this lesson covers
at: the path of one request: the content type you accept
Content type, values, processing and output fields, with the lab's password-hash leak and unchecked ticket values fixed and tested.

## Accept one type, check values
at: A clinic's front desk takes a form
Refuse other content types (415). Then **validate** type, length, range and allowed values. The lab restricts which fields change, not what goes into them.

## Reject, do not repair
at: A status of `banana` is stored
A status outside the list is stored, and an object as title crashes with a 500. Check both before the update, on the server, and reject bad input.

## Processing
at: **Processing: what you do with it.**
Valid text can still be dangerous: use query parameters and escaping, least database rights, timeouts and transactions, and compute prices and roles on the server.

## Name the output
at: It sends the whole database row.
The whole row leaks the password hash and every column added later. Send only named fields; the extra line is where someone decides.

## Why it matters
at: **A whole row is a standing leak.**
Whole rows leak more over time, unchecked values spread far, and crashes can reveal internals.

## On your service
at: For your five most used endpoints
Read real responses field by field, find whole-row serialisation and missing validation, test wrong types for 400 or 413, and agree before removing fields.
