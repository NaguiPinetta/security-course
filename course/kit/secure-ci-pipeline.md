# Secure-by-default CI pipeline

**Question it answers:** what runs on every change to stop known security mistakes, and who decides when it may be
skipped? **Built in:** Module 11. **Lands at work as:** `.github/workflows/security.yml`. **Fills:** section 11 of
the [Security record](security-record.md).

## Before you copy it

- Replace both `<...>` placeholders. Look up the commit SHA of the release you reviewed, as in
  [Lesson 11.2](../modules/m11-ci-security-gates/11-2-hardening-github-actions-workflows.md).
- Add your Semgrep rules in `.semgrep/`. Without them the code step fails.
- Remove a step that has nothing to scan. OSV-Scanner fails when it finds no lockfile. Write down what you removed.
- Expect the first run to report old findings. The secret scan reads the whole history. Revoke any real secret,
  then record its fingerprint in `.gitleaksignore`.
- Mark the job as a required check on your main branch, or it only warns.
- The file has not been run on GitHub by this course. Try it in a test repository first.
- If you also build a container image, add an image scan between the build and the push
  (the Docker course, [Lesson 14.3](https://naguipinetta.github.io/docker-course/learn/modules/m14-continuous-integration/14-3-scanning-as-a-gate)).

## The workflow

The same file is at `course/kit/files/.github/workflows/security.yml`.

```yaml
# Security checks for every pull request, every push to main, and once a week.
# Copy to .github/workflows/security.yml. Before first use:
#   1. Replace each <...> placeholder. For an action, open its repository, open the release you reviewed, and
#      copy the full 40 character commit SHA of that release. Keep the version in the comment.
#   2. Put your Semgrep rules in .semgrep/ (the SAST step fails without them).
#   3. Remove a step that has nothing to scan (no lockfile, no infrastructure code), and write that down.
# The scanners are downloaded as pinned release files and checked against a SHA-256, so no third-party
# action is involved. When you change a version, change its checksum in the same pull request.
name: Security

on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: "17 5 * * 1"

permissions:
  contents: read

jobs:
  scan:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - name: Get the code with its history
        uses: actions/checkout@<40-character commit SHA of the release you reviewed> # <version of that release>
        with:
          fetch-depth: 0
          persist-credentials: false

      - name: Install the pinned scanners
        run: |
          set -euo pipefail
          mkdir -p "$RUNNER_TEMP/bin" "$RUNNER_TEMP/dl"
          cd "$RUNNER_TEMP/dl"
          curl -sSfL -o trivy.tar.gz https://github.com/aquasecurity/trivy/releases/download/v0.77.0/trivy_0.77.0_Linux-64bit.tar.gz
          echo "c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6  trivy.tar.gz" | sha256sum -c -
          tar -xzf trivy.tar.gz -C "$RUNNER_TEMP/bin" trivy
          curl -sSfL -o gitleaks.tar.gz https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
          echo "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb  gitleaks.tar.gz" | sha256sum -c -
          tar -xzf gitleaks.tar.gz -C "$RUNNER_TEMP/bin" gitleaks
          curl -sSfL -o "$RUNNER_TEMP/bin/osv-scanner" https://github.com/google/osv-scanner/releases/download/v2.7.1/osv-scanner_linux_amd64
          echo "fb7dab19a8bd9bbe5c3189f09d4b7ee1820c9553a23bac202648a56efd2f6ee8  $RUNNER_TEMP/bin/osv-scanner" | sha256sum -c -
          chmod +x "$RUNNER_TEMP/bin/osv-scanner"
          python3 -m venv "$RUNNER_TEMP/semgrep"
          "$RUNNER_TEMP/semgrep/bin/pip" install --disable-pip-version-check -q semgrep==1.187.0
          echo "$RUNNER_TEMP/bin" >> "$GITHUB_PATH"

      - name: Secrets in the history (gitleaks)
        if: ${{ !cancelled() }}
        run: gitleaks git --redact --no-banner .

      - name: Code (Semgrep, only new findings on a pull request)
        if: ${{ !cancelled() }}
        env:
          BASE: ${{ github.event.pull_request.base.sha }}
          SEMGREP_SEND_METRICS: "off"
        run: |
          "$RUNNER_TEMP/semgrep/bin/semgrep" scan --config .semgrep --metrics=off --disable-version-check \
            --severity=ERROR --error ${BASE:+--baseline-commit "$BASE"} .

      - name: Dependencies (OSV-Scanner)
        if: ${{ !cancelled() }}
        run: osv-scanner scan source --offline-vulnerabilities --download-offline-databases -r .

      - name: Infrastructure and Dockerfiles (Trivy)
        if: ${{ !cancelled() }}
        run: |
          ignore=()
          if [ -f .trivyignore.yaml ]; then ignore=(--ignorefile .trivyignore.yaml); fi
          trivy config --skip-check-update --severity HIGH,CRITICAL --exit-code 1 "${ignore[@]}" .
```

## Gate rules and exceptions

| Finding | Action | Decided, guess (?) or open |
|---|---|---|
| A real secret | | |
| New HIGH or CRITICAL with a fix | | |
| HIGH or CRITICAL without a fix | | |
| MEDIUM and LOW | | |
| A scanner failed to run | | |

| Exception (finding and place) | Reason | Owner | Expires | Approved by |
|---|---|---|---|---|
| | | | | |

## Done when

- [ ] Every workflow states its token rights, and every action is pinned to a commit SHA.
- [ ] Code, dependency, secret and configuration scans run on pull requests, or section 11 says why not.
- [ ] A planted test finding makes the pipeline fail.
- [ ] Every exception has an owner and an expiry date.
