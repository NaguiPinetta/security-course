// Checks for Module 12 · The platform map. Format: see ../README.md.
// The files these lessons fix are scanned by Trivy (offline, built-in checks). Nothing is built or applied.

// Lesson 12.2: the Dockerfile and the .dockerignore the lesson asks for.
export const DOCKERFILE_FIXED = `# helpdesk-lab image. For scanning practice only (Lessons 11.4, 11.5 and 12.2): never push or deploy it.
FROM python:3.15-slim-trixie
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir /data && chown 10001:10001 /data /app/attachments
USER 10001:10001
EXPOSE 5050
CMD ["python", "app.py", "--db", "/data/helpdesk.db"]
`;
export const DOCKERIGNORE = `.git
.venv
.check
**/__pycache__
*.db
*.log
jar.txt
*.pickle
archive-*.tar.gz
deploy
.github
`;

// Lesson 12.3: the hardened manifest.
export const MANIFEST_FIXED = `# Practice manifest for scanning only (Lesson 12.3): never apply it to a cluster.
apiVersion: apps/v1
kind: Deployment
metadata:
  name: helpdesk
  namespace: helpdesk
spec:
  replicas: 1
  selector:
    matchLabels: { app: helpdesk }
  template:
    metadata:
      labels: { app: helpdesk }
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
`;

// Lesson 12.4: only the bucket part of deploy/main.tf. The SSH rule in the same file belongs to Lesson 11.5.
export const BUCKET_AS_SHIPPED = `  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}
`;
export const BUCKET_FIXED = `  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "attachments" {
  bucket = aws_s3_bucket.attachments.id
  versioning_configuration {
    status = "Enabled"
  }
}
`;

/** True when Trivy reports none of these rule ids. */
const clean = (ctx, ids) => !(ctx.trivy('config', '.').Results || []).some((r) => (r.Misconfigurations || []).some((m) => ids.includes(m.ID)));

// The instructions of a Dockerfile, without comments.
const instructions = (ctx, name) => ctx.readFile('Dockerfile').split('\n').map((l) => l.trim()).filter((l) => new RegExp(`^${name}\\s`, 'i').test(l)).map((l) => l.split(/\s+/).slice(1).filter((w) => !w.startsWith('--')));

const manifest = (ctx) => {
	const s = ctx.readFile('deploy/kubernetes.yaml');
	return /^kind:\s*Deployment\s*$/m.test(s) && /^\s*- name:\s*helpdesk\s*$/m.test(s);
};
const manifestCheck = (name, ids, hint) => ({ name, hint, test: (ctx) => manifest(ctx) && clean(ctx, ids) });
const bucket = (ctx) => /resource\s+"aws_s3_bucket"\s+"attachments"/.test(ctx.readFile('deploy/main.tf'));

export const local = {
	'12.2': {
		title: 'Lesson 12.2 · Containers and images: fix the Dockerfile',
		dir: 'helpdesk-lab',
		needs: ['trivy'],
		checks: [
			{
				name: 'The base image has a version tag, not a moving one',
				test: (ctx) => {
					const froms = instructions(ctx, 'FROM');
					const stages = froms.map((f) => f[2]).filter(Boolean);
					return froms.length > 0 && clean(ctx, ['DS-0001']) && froms.every(([ref]) => {
						if (stages.includes(ref)) return true;
						const [tag, digest] = ref.split('@');
						return /:[^/:]*\d+\.\d+[^/:]*$/.test(tag) && (digest === undefined || /^sha256:[0-9a-f]{64}$/.test(digest));
					});
				},
				hint: 'Step 3: name a version, for example python:3.15-slim-trixie. A digest is optional, but if you add one it must be the real 64 characters, not a placeholder.'
			},
			{
				name: 'The service runs as a numbered non-root user',
				test: (ctx) => {
					const users = instructions(ctx, 'USER');
					return clean(ctx, ['DS-0002']) && users.length > 0 && /^[1-9]\d*(:\d+)?$/.test(users.at(-1)[0]);
				},
				hint: 'Step 3: add USER 10001:10001 after the lines that need root.'
			},
			{
				name: '.dockerignore keeps the Git history, the virtual environment and the database out',
				test: (ctx) => {
					if (!ctx.exists('.dockerignore')) return false;
					const lines = ctx.readFile('.dockerignore').split('\n').map((l) => l.trim().replace(/^(\*\*\/|\/)/, '').replace(/\/$/, ''));
					return lines.includes('.git') && lines.includes('.venv') && (lines.includes('*.db') || lines.includes('helpdesk.db'));
				},
				hint: 'Step 4: create .dockerignore next to the Dockerfile with .git, .venv and *.db on their own lines.'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write('Dockerfile', DOCKERFILE_FIXED); fx.write('.dockerignore', DOCKERIGNORE); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'12.3': {
		title: 'Lesson 12.3 · Kubernetes: harden the manifest',
		dir: 'helpdesk-lab',
		needs: ['trivy'],
		checks: [
			manifestCheck('Not privileged, and no way to gain more rights', ['KSV-0017', 'KSV-0001'], 'Step 2: privileged: false and allowPrivilegeEscalation: false on the container.'),
			manifestCheck('The pod does not use the network of the node', ['KSV-0009'], 'Step 2: remove hostNetwork: true.'),
			manifestCheck('The process is not root', ['KSV-0012', 'KSV-0118'], 'Step 2: runAsNonRoot: true and runAsUser: 10001 in the pod securityContext.'),
			manifestCheck('The root filesystem is read-only', ['KSV-0014'], 'Step 2: readOnlyRootFilesystem: true, plus emptyDir volumes where the app writes.'),
			manifestCheck('All Linux capabilities are dropped and a seccomp profile is set', ['KSV-0003', 'KSV-0004', 'KSV-0106', 'KSV-0030', 'KSV-0104'], 'Step 2: capabilities drop ["ALL"] and seccompProfile type RuntimeDefault.'),
			manifestCheck('CPU and memory have requests and limits', ['KSV-0011', 'KSV-0015', 'KSV-0016', 'KSV-0018'], 'Step 2: add resources with requests and limits for cpu and memory.'),
			manifestCheck('The image is not tagged latest', ['KSV-0013'], 'Step 2: give the image a version tag, for example 1.0.0.')
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.write('deploy/kubernetes.yaml', MANIFEST_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	},
	'12.4': {
		title: 'Lesson 12.4 · Cloud storage: close and version the bucket',
		dir: 'helpdesk-lab',
		needs: ['trivy'],
		checks: [
			{
				name: 'All four public access switches of the bucket are on',
				test: (ctx) => bucket(ctx) && clean(ctx, ['AWS-0086', 'AWS-0087', 'AWS-0091', 'AWS-0093', 'AWS-0094']),
				hint: 'Step 3: set all four settings of aws_s3_bucket_public_access_block to true. Keep the resource.'
			},
			{
				name: 'The bucket keeps old versions',
				test: (ctx) => bucket(ctx) && clean(ctx, ['AWS-0090']),
				hint: 'Step 4: add an aws_s3_bucket_versioning resource for the bucket, with status "Enabled".'
			}
		],
		fixtures: {
			good: (fx) => { fx.setup('helpdesk-lab'); fx.replace('deploy/main.tf', BUCKET_AS_SHIPPED, BUCKET_FIXED); },
			bad: (fx) => { fx.setup('helpdesk-lab'); }
		}
	}
};

export const browser = {};
