# Key points · 2.5 Segmentation, firewalls and the DMZ

## What this lesson covers
at: why one flat network is a risk
Segments, the DMZ, rule evaluation, default deny, egress filtering, and an egress list in the lab.

## Bulkheads
at: A ship has bulkheads
A flat network lets one compromise reach everything. Segments allow only listed paths; the **DMZ** faces outside.

## Order and default deny
at: **Firewalls and security groups** are the things that enforce
AWS security groups only allow. Many firewalls stop at the first match, so order matters. What no rule allows is refused.

## Outbound too
at: **Egress filtering** controls what goes *out*.
Allow only needed destinations. The lab's link preview has such a list in application code.

## Limits
at: It is an allow-list of destinations with default deny
A list is only as good as its entries, and segmentation does not check what travels on an allowed path.

## Why it matters
at: **It limits the damage of the breach you did not prevent.**
Smaller damage, safe failure, and a catch for outbound traffic.

## On your service
at: Draw your zones
Draw zones, find wide rules, list outbound needs, and agree changes.
