# Key points · 4.2 Data flows and trust boundaries

## What this lesson covers
at: the parts of a data flow diagram
Data flow diagrams as text tables, trust boundaries, the lab's four, and finding flows in code.

## Four parts
at: Think of a building with a lobby
**Actors**, **processes**, **data stores** and **data flows**. A **trust boundary** is where the level of trust changes.

## The lab as a table
at: And the flows that cross a boundary:
Five flows cross four boundaries: browser to app (two), app to database file, app to internal service, operator to files.

## Boundaries without networks
at: **The boundaries are not all networks.**
A file, a server-made request and an imported export are boundaries too. Data keeps the trust level of whoever made it.

## Finding flows
at: Look for the places where data enters or leaves
Look for routes, database connections, outbound requests, file reads, commands, queues and logs. Draw processes, not functions.

## Why it matters
at: You can't protect a path you forgot
Forgotten scripts and endpoints are ways in. Boundaries focus effort, and every threat points at one flow.

## On your service
at: List actors, processes and stores in a table
Table your elements and flows, mark where trust changes, and ask the operator what is missing.

## Reading the flows
at: Each row covers the request and its reply.
f1 to f5 cross b1 to b4. Sign-in has its own row because its data and risks differ from ordinary requests.

## Keep it current
at: Draw processes, not functions.
Keep one level and split big tables by feature. A new route, outbound call or store changes the diagram.
