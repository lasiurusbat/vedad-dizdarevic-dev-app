#!/bin/sh
# Builds copies of the CV with the phone number, to attach to applications. Never publish them.
# The number is read from cv/reference/phone.txt and the PDFs go to cv/reference/private/; all of
# cv/reference/ is git-ignored, and the site build only uses cv/build.sh.
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
number="$root/cv/reference/phone.txt"
out="$root/cv/reference/private"

if [ ! -s "$number" ]; then
  echo "cv/build-private.sh: put the phone number in $number first." >&2
  exit 1
fi
phone=$(head -n 1 "$number")

mkdir -p "$out"
for lang in en de; do
  upper=$(printf '%s' "$lang" | tr '[:lower:]' '[:upper:]')
  file="$out/Vedad_Dizdarevic_CV_$upper.pdf"
  typst compile "$root/cv/template.typ" "$file" \
    --root "$root/cv" \
    --font-path "$root/cv/fonts" \
    --ignore-system-fonts \
    --pdf-standard a-2a,ua-1 \
    --input "lang=$lang" \
    --input "phone=$phone"
  echo "$file"
done
