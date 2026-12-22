# Key points · 2.4 Secure and insecure protocols

## What this lesson covers
at: what makes a protocol insecure
Why protocols are insecure, their replacements, what plain HTTP carries, and flagging insecure endpoints.

## Postcards
at: A postcard and a sealed letter use the same post
Insecure means missing encryption, integrity or authentication of the other end.

## Old and new
at: | Telnet | 23 | logins and commands in clear text |
Telnet to SSH, FTP to SFTP or FTPS, HTTP to HTTPS, LDAP and mail to TLS, SNMP v1/v2c to v3.

## Three traps
at: **Optional encryption is weak encryption.**
Require TLS, verify the other end, and switch the old service off. Internal networks are not trusted.

## What HTTP shows
at: **What plain HTTP carries.**
The lab's sign-in sends name, password and session cookie as readable text.

## Why it matters
at: **A read password is reused.**
Passwords get reused, data can be changed unnoticed, and replacements usually exist.

## On your service
at: Search configuration and code for
Search for plain addresses and optional TLS, then agree the move and turn the old service off.
