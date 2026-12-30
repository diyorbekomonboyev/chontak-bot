#!/bin/sh
# Claude sahifasidagi umumiy fayllardan ilova nusxasini yasaydi: sh yasa.sh ../chontak/web
set -e
cp "$1/tahlil.js" public/tahlil.js
{ echo 'if (window.claude) {'; sed 's/^{$/{/' "$1/app.js"; echo '}'; } > public/app.js
python3 - "$1" <<'P'
import sys
s=open(sys.argv[1]+'/index.html').read()
a='<script src="tahlil.js">'
assert s.count(a)==1
s=s.replace(a,'<script src="https://telegram.org/js/telegram-web-app.js"></script>\n<script src="ulagich.js"></script>\n'+a).replace("#ga[hidden]","")
open('public/index.html','w').write(s)
P
