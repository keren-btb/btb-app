#!/bin/sh
# Makes control_room_tw.css from the Tailwind class names used in control_room.html and the scripts it loads.
# Run it after adding or changing a class="..." there:  sh tools/control-room-styles.sh
# With --check it changes nothing and says whether the file is up to date. Then raise ?v= on the link in control_room.html.
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d) || exit 1
echo '@tailwind base;@tailwind components;@tailwind utilities;' > "$T/in.css"
FILES="./control_room.html$(grep -oE 'btb_[a-z_]+\.js' control_room.html | sort -u | sed 's#^#,./#' | tr -d '\n')"
npx --yes tailwindcss@3.4.17 --content "$FILES" -i "$T/in.css" -o "$T/out.css" --minify >/dev/null 2>&1 || { echo "Tailwind did not run"; exit 1; }
{ head -n 1 control_room_tw.css; cat "$T/out.css"; } > "$T/new.css"
if cmp -s "$T/new.css" control_room_tw.css; then echo "control_room_tw.css is up to date"
elif [ "$1" = "--check" ]; then echo "control_room_tw.css is OUT OF DATE: run sh tools/control-room-styles.sh"; exit 1
else cp "$T/new.css" control_room_tw.css; echo "control_room_tw.css remade"; fi
