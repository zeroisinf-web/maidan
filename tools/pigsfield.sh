#!/bin/sh
# मैदान को pigsfield.com/maidan/ के लिए Pigsfield के भंडार में रखो: tools/pigsfield.sh /रास्ता/pigsfield
set -e
[ -f "$1/wrangler.jsonc" ] || { echo "Pigsfield का फ़ोल्डर बताइए"; exit 1; }
d=$(cd "$(dirname "$0")/../docs" && pwd)
python3 "$(dirname "$0")/stamp.py"
rm -rf "$1/maidan" && mkdir "$1/maidan" && cp -r "$d/." "$1/maidan/"
echo "रखा: $1/maidan ($(find "$1/maidan" -type f | wc -l) फ़ाइलें)"
