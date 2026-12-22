# Module 12 · The platform map

Your code runs on something: a container, a cluster, a cloud account, an operating system. This module draws the
whole platform once, says who owns each control, fixes one planted mistake per layer in helpdesk-lab, and links
to the course that teaches each layer in depth.

| | Page | Time |
|---|---|---|
| 12.1 | [Shared responsibility across IaaS, PaaS, SaaS and serverless](12-1-shared-responsibility-across-iaas-paas-saas-and-serverless.md) | 25 min |
| 12.2 | [Containers and images](12-2-containers-and-images.md) | 30 min |
| 12.3 | [Kubernetes](12-3-kubernetes.md) | 30 min |
| 12.4 | [Cloud accounts, storage and posture management](12-4-cloud-accounts-storage-and-posture-management.md) | 25 min |
| 12.5 | [Hardening the operating system](12-5-hardening-the-operating-system.md) | 30 min |

**By the end of this module** you can say who owns each platform control for your service, fix the common
mistakes in a Dockerfile, a Kubernetes manifest and a storage bucket, and review a host against a baseline.

**Adds to the security kit:** the [platform controls map](../../kit/platform-controls-map.md).

## Milestone: use it at work

- **At work you can now:** answer "who patches that, and how would we know if it were wrong?" for every layer.
- **Tool:** [Platform controls map](../../kit/platform-controls-map.md), filled into section 12 of your
  [Security record](../../kit/security-record.md).
- **Security record:** section 12, one row per layer with its control, owner, check and status.
- **Done when:**
  - [ ] Every layer your service uses has a row with a named owner, not only a team.
  - [ ] Each row has a check that somebody can run, or is marked open.
  - [ ] Public storage, root containers and unpatched hosts are each answered yes, no or open.
  - [ ] The rows the provider owns say what evidence you rely on.

**Team session (optional, about an hour):** fill the map together on one screen. Each time two people give
different owners for a row, write it down as open and name who settles it.
