# TASK-06: Build on GitHub without the scanners

The first Pages build failed: the local-check tests need the pinned scanners and the lab's Python environment, which the
build machine does not have. On CI, skip exactly those tests, visibly and with the reason. Everywhere else a missing tool
stays a failure. No downloads are added to the workflow.
