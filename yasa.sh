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
def r(s,a,b):
    assert s.count(a)==1,a; return s.replace(a,b)
s=r(s,'</style>','''/* Qarzlar bo'limi */
nav{grid-template-columns:repeat(3,1fr)}nav a{flex-direction:column;gap:1px;font-size:15px;min-height:54px}
.qjami{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:16px}.qjami p{background:var(--sirt);border-radius:20px;padding:14px;font-size:15px;color:var(--dim)}
.qjami b{display:block;color:var(--ink);font:500 clamp(17px,5vw,24px)/1.3 "Space Grotesk",Inter,sans-serif}.otgan{color:var(--red)!important}
</style>''')
s=r(s,'<div class="oxir">','<section id="qarzlar" hidden></section>\n<div class="oxir">')
s=r(s,'Hisobot</a></nav>','Hisobot</a><a href="#qarz"><svg class="b" viewBox="0 0 24 24"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg>Qarzlar</a></nav>')
s=r(s,'<script src="app.js"></script>','<script src="app.js"></script>\n<script src="qarz.js"></script>')
open('public/index.html','w').write(s)
P
