#!/bin/sh
# mirror the build into the session scratchpad that the preview server reads
rsync -a --exclude tools --exclude .claude "$(dirname "$0")/../" "$1/"
