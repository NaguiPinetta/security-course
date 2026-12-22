# Key points · 12.3 Kubernetes

## What this lesson covers
at: the settings in one manifest that decide how much a compromised container can do
Manifest settings that limit a compromised container, checked with Trivy without a cluster.

## Keys you hand out
at: Picture an office building
Pods share nodes. The `securityContext` settings in a manifest decide what each container may do there.

## What the lab gives away
at: removes most of the walls between the container and the node
Privileged mode, host network, root, a writable filesystem and no capability limits let one compromised container reach far.

## Filters, limits and tokens
at: Seccomp filters the system calls a process may make
Name the default seccomp profile, set requests and limits, and do not hand out an API token the app never uses. None of this fixes a code bug.

## Why it matters
at: One setting can undo the isolation
One setting can undo isolation, short manifests get copied, and these lines can be reviewed in a pull request.

## Your cluster
at: Scan your manifests or rendered charts
Scan first, read without changing, list what each workload writes, and test on a test cluster before rollout.

## Where the rest lives
at: None of these fixes a bug in your code
These settings limit reach, can break a service that relied on them, and are not the whole story: access rules and network policies are separate.
