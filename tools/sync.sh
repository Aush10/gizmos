#!/usr/bin/env bash
# Copies the working tree to the project's shared folder (skips installed packages, git data and build output).
src="$(cd "$(dirname "$0")/.." && pwd)"
cd "$src" && tar --exclude=node_modules --exclude=.git --exclude=dist --exclude=target --exclude='*.zip' --exclude=./desktop/src-tauri/gen -cf - . | tar -xf - -C /mnt/project-files/gizmo/
