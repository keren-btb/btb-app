import re, html, sys, json
def slug(t):
    t = t.split('(')[0]
    t = re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
    return t
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return t
def convert(path, prefix):
    out = []; ids = []
    sec_open = sub_open = ul_open = False
    title = ''
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('# '):
            title = line[2:]; continue
        if not line.strip():
            continue
        if line.startswith('## ') or line.startswith('### '):
            if ul_open: out.append('</ul>'); ul_open = False
            if line.startswith('## '):
                if sub_open: out.append('</div>'); sub_open = False
                if sec_open: out.append('</section>')
                t = line[3:]; sid = prefix + slug(t); ids.append((sid, t))
                out.append(f'<section class="sec" id="{sid}"><h2>{inline(t)}</h2>'); sec_open = True
            else:
                if sub_open: out.append('</div>')
                t = line[4:]
                out.append(f'<div class="sub"><h3>{inline(t)}</h3>'); sub_open = True
            continue
        if sec_open and not sub_open:
            out.append('<div class="sub">'); sub_open = True
        if line.startswith('- '):
            if not ul_open: out.append('<ul>'); ul_open = True
            out.append(f'<li>{inline(line[2:])}</li>'); continue
        if ul_open: out.append('</ul>'); ul_open = False
        out.append(f'<p class="intro">{inline(line)}</p>' if not sec_open else f'<p>{inline(line)}</p>')
    if ul_open: out.append('</ul>')
    if sub_open: out.append('</div>')
    if sec_open: out.append('</section>')
    return title, '\n'.join(out), ids
s_title, s_html, s_ids = convert(sys.argv[1], '')
t_title, t_html, t_ids = convert(sys.argv[2], 'tech-')
tpl = open(sys.argv[3], encoding='utf-8').read()
def toc(ids): return ''.join(f'<a href="#{i}" class="chip">{html.escape(t.split(" (")[0])}</a>' for i, t in ids)
tpl = tpl.replace('%%STAFF%%', s_html).replace('%%TECH%%', t_html).replace('%%STAFF_TOC%%', toc(s_ids)).replace('%%TECH_TOC%%', toc(t_ids))
open(sys.argv[4], 'w', encoding='utf-8').write(tpl)
print('\n'.join(i for i,_ in s_ids)); print('--'); print('\n'.join(i for i,_ in t_ids))
