# Key points · 2.1 Ports, protocols and the layers that matter

## What this lesson covers
at: what a port, a socket and a listening address are
Ports, sockets and listening addresses, the network layers that matter, listing the lab's listeners, and classifying them as exposed or local.

## Doors that face the street
at: Picture an office building
The IP address is the building, the **port** is the room. A **listening socket** is a program waiting for connections.

## The address decides who reaches it
at: is **loopback**. Only programs on the same machine
`127.0.0.1` and `::1`: this machine only. `0.0.0.0`, `::` or `*`: every address. The lab refuses anything but loopback.

## Exposed and reachable
at: **Exposed is not the same as reachable.**
A firewall may still block a wide listener, but listen narrowly anyway. Controls live at layers: link, IP, transport, application.

## Ports are conventions
at: A control at one layer does not see the others
A firewall passes SQL injection over 443. A port number is only a habit: ask the machine what listens.

## Why it matters
at: **An unintended listener is an open door.**
A wide, unprotected listener needs no clever attack, the fix is often one line, and protection starts with a list.

## On your service
at: On a machine you are allowed to inspect
List listeners and published container ports, say who needs each, and agree changes with your team.
