#!/bin/bash
# is every script fine alone, and all of them together? (a name used twice at the top level stops the game)
cd "$(dirname "$0")/../elemental-fists" || exit 1
ok=1;for f in *.js;do node --check "$f"||{ echo "BAD $f";ok=0;};done
L=$(grep -o '<script src="[a-z0-9]*\.js"' index.html|sed 's/.*"\(.*\)"/\1/');a=$(mktemp --suffix=.js);cat $L $([ -f dark.js ]&&echo dark.js) > "$a";node --check "$a"||ok=0;rm -f "$a";[ $ok = 1 ]&&echo ALL OK
