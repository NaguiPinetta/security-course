# Key points · 14.3 Scanning your lab with Nmap

## What this lesson covers
at: what a port scan is
Port scans, the states open, closed and filtered, a loopback-only check in Python, and the exposure map.

## Three states
at: That is the view from inside the building.
Open: accepted. Closed: refused, nothing listens. Filtered: no usable answer, so you do not know.

## Read with care
at: These are its names for the states
A state is what the scanner saw from where it stood. An open port is a question; a number does not prove the service; IPv4 and IPv6 loopback can differ.

## Scanning is an action
at: It sends traffic, it shows up in logs
Scan only what you have permission for. The lesson’s Python script refuses any address that is not loopback.

## Why it matters
at: Forgotten listeners are found this way.
Scans find forgotten listeners and test the firewall. Filtered is not closed, and neither means safe.

## On your service
at: write the ports each system of your service should show
Write expected ports per vantage point, get approval before a network scan, and give every difference an owner.
