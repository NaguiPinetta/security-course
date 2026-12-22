# Platform controls map

**Question it answers:** for every layer under this service, which control protects it, who owns it, and how
would we know it is wrong?

Built in Module 12. Lands in section 12 of the [Security record](security-record.md), which lives in your
service's repository as `docs/security/record.md`.

## The map

Copy the table. Replace the "usual owner" with a person's name, delete layers you do not have, and mark each row
**decided**, **guess (?)** or **open**. The owner column says who is usually responsible; your contract and your
team decide the real answer.

| Layer | Control | Usual owner | How to check it | Taught in | Status |
|---|---|---|---|---|---|
| Service model | Written split of patching, settings and data between provider and team | Team lead | Review the table from Lesson 12.1 when a service moves | [12.1](../modules/m12-the-platform-map/12-1-shared-responsibility-across-iaas-paas-saas-and-serverless.md), [AWS 1.2](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-2-the-shared-responsibility-model) | |
| Cloud account | Multi-factor sign-in, personal identities, least privilege, activity log | Platform or operations | List administrators and their sign-in methods | [AWS 1.4](https://naguipinetta.github.io/aws-course/learn/modules/m01-introduction-to-aws/1-4-a-safe-account-root-user-mfa-and-budgets), [AWS 17.3](https://naguipinetta.github.io/aws-course/learn/modules/m17-well-architected-review-and-cost/17-3-security-baseline-what-to-switch-on-first) | |
| Storage | No public access; versions kept | Service team | `trivy-config` on the files; a posture check on the live account | [12.4](../modules/m12-the-platform-map/12-4-cloud-accounts-storage-and-posture-management.md), [AWS 6.2](https://naguipinetta.github.io/aws-course/learn/modules/m06-s3-storage/6-2-who-can-read-it-block-public-access-and-bucket-policies) | |
| Cloud network | No administration ports open to the internet | Platform or operations | Scan the infrastructure files; compare with the exposure map | [11.5](../modules/m11-ci-security-gates/11-5-scanning-infrastructure-as-code.md) | |
| Image | Version or digest pin, non-root user, narrow build context | Service team | `trivy-config` on the Dockerfile; an image scan in CI | [12.2](../modules/m12-the-platform-map/12-2-containers-and-images.md), [Docker 7.4](https://naguipinetta.github.io/docker-course/learn/modules/m07-image-size-and-security/7-4-pinning-base-images-and-dependencies) | |
| Cluster workload | Not privileged, not root, read-only root, limits | Service team | `trivy-config` on the manifests | [12.3](../modules/m12-the-platform-map/12-3-kubernetes.md), [Production 6.2](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/6-2-pod-security-standards-and-securitycontext) | |
| Cluster | Access rules, network policies, secrets | Platform or operations | Review who can read secrets and which pods may talk | [Production 6.1](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/6-1-rbac-and-service-accounts), [Production 4.5](https://naguipinetta.github.io/production-course/learn/modules/m04-services-and-networking/4-5-network-policies) | |
| Operating system | Patches, few services, key sign-in, firewall, few administrators | Platform or operations | Compare with the baseline; read the listening ports | [12.5](../modules/m12-the-platform-map/12-5-hardening-the-operating-system.md), [Linux 14.5](https://naguipinetta.github.io/linux-course/learn/modules/m14-server-review/14-5-a-full-server-review) | |
| SaaS products | Who has an account, what data they hold, multi-factor sign-in | Named person per product | Review the user list | [12.1](../modules/m12-the-platform-map/12-1-shared-responsibility-across-iaas-paas-saas-and-serverless.md) | |

## Done when

- [ ] Every layer your service uses has a row with a named owner.
- [ ] Each row has a check somebody can run, or is marked open.
- [ ] Public storage, root containers and unpatched hosts are each answered yes, no or open.
- [ ] Rows the provider owns say what evidence you rely on.
