# Lesson 12.3 · Kubernetes

**Covers:** the settings in one manifest that decide how much a compromised container can do (privileged mode, the node's network, root, a writable filesystem, capabilities, the system call filter, resource limits); fixing them in the lab's Deployment; checking it with Trivy without a cluster; where the other cluster controls are. **Does not cover:** Pod Security Standards and how to enforce them ([production course, Lesson 6.2](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/6-2-pod-security-standards-and-securitycontext)), who may do what in the cluster ([Lesson 6.1](https://naguipinetta.github.io/production-course/learn/modules/m06-cluster-security/6-1-rbac-and-service-accounts)), traffic between pods ([Lesson 4.5](https://naguipinetta.github.io/production-course/learn/modules/m04-services-and-networking/4-5-network-policies)), or secrets in the cluster ([Module 12 of that course](https://naguipinetta.github.io/production-course/learn/modules/m12-secrets/12-1-a-threat-model-for-secrets)).

## 1 · The idea

Picture an office building with shared stairs and a master key cupboard. Each company rents a room. The building is safe only if a room key opens that room, not the cupboard. **Kubernetes** runs your containers on shared machines called **nodes**. A **pod** is the smallest thing it runs: one or more containers. A **manifest** is the file that describes what to run, and its `securityContext` settings are the keys you hand out.

The lab's `deploy/kubernetes.yaml` is a **Deployment**, a manifest that keeps a number of identical pods running. It hands out nearly everything:

```yaml
    spec:
      hostNetwork: true
      containers:
        - name: helpdesk
          image: registry.example.com/helpdesk:latest
          ports:
            - containerPort: 5050
          securityContext:
            privileged: true
```

Here is what each part, and each missing part, allows.

- **`privileged: true`** removes most of the walls between the container and the node. Treat it as root on the node.
- **`hostNetwork: true`** puts the pod on the node's own network, so it can reach services that listen only on the node, and rules written for pods may not apply.
- **No `runAsNonRoot`**: the process may be root.
- **A writable root filesystem**: whoever breaks in can drop tools next to your code. `readOnlyRootFilesystem: true` stops that. Give back only the folders the app writes, as `emptyDir` volumes (scratch folders that vanish with the pod).
- **Capabilities** are slices of root's power. `drop: ["ALL"]` gives them up.
- **No seccomp profile named.** Seccomp filters the system calls a process may make; `RuntimeDefault` uses the container runtime's standard filter.
- **No resource requests or limits.** One stuck or abused pod can take the node's CPU and memory from its neighbours.
- **A service account token.** By default a pod is usually handed a token for the cluster's API. An app that never calls that API does not need one: `automountServiceAccountToken: false`.

None of these fixes a bug in your code. They decide how far a bug reaches. Each can also break a service that relied on it, which is why you test on a test cluster first.

**Where the rest lives.** A cluster also needs access rules (RBAC), network policies, admission rules that refuse bad manifests, and careful handling of secrets. The production course teaches those. This lesson stays with the one file a developer usually writes.

## 2 · Why it matters

- **One setting can undo the isolation.** A privileged pod turns a bug in one service into a problem for the whole node.
- **Defaults are permissive.** A short manifest works, so it gets copied, with everything it leaves open.
- **The file is reviewable.** These settings are lines in a pull request, where a second person or a scanner can catch them.
- **Limits protect your neighbours.** They are a reliability control with a security side.

## 3 · Try it

Twenty minutes. You need no cluster: Trivy reads the manifest as text. Never apply this file anywhere.

1. Scan the manifest and read the findings:

```bash
cd ~/security-practice/helpdesk-lab
node ~/security-course/practice/scan.mjs trivy-config --only kubernetes
```

2. Open `deploy/kubernetes.yaml`. Replace everything from the `spec:` line under `template:` to the end of the file with this, keeping the indentation. The `hostNetwork` line goes, and the image gets a version tag:

```yaml
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        fsGroup: 10001
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: helpdesk
          image: registry.example.com/helpdesk:1.0.0
          ports:
            - containerPort: 5050
          securityContext:
            privileged: false
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { cpu: 500m, memory: 256Mi }
          volumeMounts:
            - { name: data, mountPath: /data }
            - { name: attachments, mountPath: /app/attachments }
            - { name: tmp, mountPath: /tmp }
      volumes:
        - { name: data, emptyDir: {} }
        - { name: attachments, emptyDir: {} }
        - { name: tmp, emptyDir: {} }
```

3. Scan again and run the check:

```bash
node ~/security-course/practice/scan.mjs trivy-config --only kubernetes
node ~/security-course/practice/check.mjs 12.3
```

4. Commit in the lab's repository:

```bash
git commit -am "Harden the helpdesk Deployment"
```

**What you should see:** (1) Nineteen findings. Among the lines:

```text
deploy/kubernetes.yaml  KSV-0009 HIGH  Access to host network
deploy/kubernetes.yaml  KSV-0014 HIGH  Root file system is not read-only
deploy/kubernetes.yaml  KSV-0017 HIGH  Privileged
deploy/kubernetes.yaml  KSV-0118 HIGH  Default security context configured
```

(3) One finding is left: `KSV-0125 MEDIUM  Restrict container images to trusted registries`. Trivy does not know your registry, and `registry.example.com` is a sample name, so note it and move on. Then seven ✓ lines and `7 of 7 checks pass.` (4) One file changed.

The CPU and memory numbers are samples. Real ones come from measuring your service. The `emptyDir` at `/app/attachments` starts empty and vanishes with the pod; a real service would keep uploads in a volume or object storage that lasts.

## 4 · On your service

Read-only first.

1. Scan your manifests or rendered charts: `node ~/security-course/practice/scan.mjs trivy-config <folder>`.
2. On a cluster you are allowed to read, list what runs as privileged or on the host network. Reading is enough; change nothing.
3. For each workload, find what it writes. That list decides your volumes.
4. Try the hardened settings on a test cluster, then agree with your team before rolling them out. A read-only filesystem or a dropped capability can stop a service at start.

Questions to bring to the team: Which workloads are privileged, and why? Does anything refuse such a manifest before it reaches the cluster? Which pods carry a token they never use?

## 5 · Check yourself

1. What does `privileged: true` give away? **Most of the isolation between the container and the node; treat it as root on the node.**
2. How does an app write files when the root filesystem is read-only? **Through volumes mounted only where it writes, such as an `emptyDir` for temporary data.**
3. Why set resource limits in a security review? **So one abused or stuck pod cannot starve the others on the node.**
4. Does a hardened `securityContext` fix a SQL injection in the app? **No. It limits how far a compromise reaches into the node, not what the app does with its own data.**

## 6 · Record note

In section 12 of your [Security record](../../kit/security-record.md), write one row for your cluster settings: which workloads run as root or privileged and why, who owns RBAC and network policy, and the check that reads your manifests. Mark each decided, guess (?) or open.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-190, Application Container Security Guide (September 2017): https://csrc.nist.gov/pubs/sp/800/190/final (checked 2026-12-22).
- Trivy, misconfiguration checks for Kubernetes: https://trivy.dev/
- Production course, Modules 4, 6 and 12, linked above.

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

Think of an office building. Each company gets a room key. The building is safe only if that key doesn't also open the master key cupboard. Kubernetes runs your containers on shared machines called nodes, and the security settings in your manifest are the keys you hand out.

Our lab's manifest hands out nearly everything. Privileged mode removes most of the walls between the container and the node, so treat it as root on the node. Host network puts the pod on the node's own network. Nothing says the process can't be root. The filesystem is writable, so an intruder can drop tools next to your code. No capabilities are dropped, no system call filter is named, and there are no resource limits, so one stuck pod can starve its neighbours.

Each of these is a door. None of them is a bug in your code, but together they decide what an intruder can do after finding one. The fix is a handful of lines. Run as user ten thousand and one, not root. Turn off privileged mode and privilege escalation. Make the root filesystem read-only, and add small scratch volumes only where the app writes. Drop all capabilities, use the default system call filter, and set requests and limits. If the app never talks to the cluster's API, don't give it a token.

You don't need a cluster to check this. Trivy reads the file. It reports nineteen findings before the fix. After it, one is left, about trusted registries, because our registry name is only a sample. The checker then passes seven of seven. The CPU and memory numbers are samples too. Yours should come from measuring.

Remember what this does not do. It doesn't fix a bug in your code. It limits how far that bug reaches.

The wider cluster controls, such as who may do what, traffic rules between pods and secrets, are taught in the production course.

A rule that refuses such a manifest before it reaches the cluster is also worth asking about.

On your own service, scan your manifests first, and only read the cluster. List what each workload writes, try the hardened settings on a test cluster, and agree with your team before rolling them out, because a service that relied on one of these settings can fail to start.

</details>
