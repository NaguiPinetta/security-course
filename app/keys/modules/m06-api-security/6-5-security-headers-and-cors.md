# Key points · 6.5 Security headers and CORS

## What this lesson covers
at: four response headers and what each one stops
Four headers, what CORS permits, why reflecting origins with credentials is dangerous, and a fix that later headers can join.

## Four headers
at: A parcel carries labels
`nosniff`, frame denial (against clickjacking), no referrer and `no-store`. Headers tell the browser what not to do.

## HSTS, CSP and CORS
at: Two more belong on the list.
Add HSTS where the service is on HTTPS; CSP comes in 7.6. **CORS** lets a named origin read responses; the lab echoes any origin with credentials.

## A list you wrote
at: Whatever origin asks is echoed back
Echoing lets any origin read as the signed-in user, around the browser's ban on `*` with credentials. Allow only exact origins from your own list.

## Limits and one place
at: Compare the whole origin exactly.
Add `Vary: Origin`. CORS only limits browser reading, not scripts, so it never replaces authentication. Set headers in one function from one dictionary.

## Why it matters
at: **A reflected origin undoes a browser protection.**
Reflection undoes same-origin protection; headers are cheap, cover every route, and are easy to lose, so test them.

## On your service
at: Fetch the headers of your home page
Read headers of a page, an API reply and an error, find who sets them, send a made-up Origin, and agree before changing CORS or HSTS.
