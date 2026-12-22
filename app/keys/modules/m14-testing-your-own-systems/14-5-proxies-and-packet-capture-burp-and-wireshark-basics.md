# Key points · 14.5 Proxies and packet capture: Burp and Wireshark basics

## What this lesson covers
at: what an intercepting proxy and a packet capture each show
Proxies, packet capture, HTTPS interception, a tiny logging proxy and safe handling of captures.

## Proxy and capture
at: A secretary who passes every letter
An intercepting proxy shows and edits HTTP from clients pointed at it (Burp, ZAP). Wireshark captures packets on an interface.

## The client is not trusted
at: everything your client sends can be seen and changed
The server must check again. To read HTTPS a proxy needs its own certificate authority: trust it only in a separate browser profile.

## Captures are secrets
at: Treat the file like a copy of the database
Test accounts, masked secrets, deletion, and only your own traffic. The lesson’s proxy forwards only to 127.0.0.1.

## Why it matters
at: It is the fastest way to debug a security setting.
Great for debugging and for showing what the server really accepts; the evidence itself is dangerous.

## On your service
at: which values does the client send that the server should not trust
Find values the server must not trust, check the server code, and mask captures.
