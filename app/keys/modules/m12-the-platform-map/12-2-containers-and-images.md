# Key points · 12.2 Containers and images

## What this lesson covers
at: what an image and a container are, for security purposes
Images and containers, three Dockerfile mistakes and their fixes, and a Trivy check of the file.

## The box and its recipe
at: An **image** is a packed box
An image travels with everything packed in it. The lab's Dockerfile uses a moving tag, runs as root and copies the whole folder.

## Pin the base
at: A **tag** is a name the publisher can point at
Name a version tag. A real digest fixes the exact content, but then someone must move it forward to get security fixes.

## Not root
at: With no `USER` line, and a base that sets none
Add `USER 10001:10001` and give that user only the folders the service writes.

## Leave things out
at: copies everything next to the Dockerfile
`COPY . .` can carry history, databases and keys into the image. `.dockerignore` keeps them out. A config scan does not check packages for vulnerabilities.

## Why it matters
at: The image is what ships
A copied secret ships everywhere, root makes the next bug worse, and a repeatable build can be reviewed.

## Your images
at: Check the build context
Scan your files, check `.dockerignore` and the running user, and rotate any secret that reached a pushed image.

## The fixed pair
at: Here is the fixed pair
A versioned base, a numbered non-root user that owns only the data and upload folders, and a Trivy scan that reads the file without building it.
