# Compare titres, descriptions, H1, liens, meta, JSON-LD et texte visible de deux dist. Usage : cmp.py <avant> <apres>
import sys,os,re,html
# Balises qui séparent visuellement le texte : un blanc autour d'elles ne se voit pas.
BLOCS={'br','p','div','h1','h2','h3','h4','h5','h6','li','ul','ol','tr','td','th','table','thead','tbody','section','article','header','footer','nav','main','aside','dt','dd','dl','figure','figcaption','blockquote','hr','form','label','option','select','details','summary','address','body','html','head','title'}
from html.parser import HTMLParser
A,B=sys.argv[1],sys.argv[2]
def pages(d):
    r=[]
    for root,_,fs in os.walk(d):
        for f in fs:
            if f.endswith('.html'): r.append(os.path.relpath(os.path.join(root,f),d))
    return sorted(r)
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.title='';s.desc='';s.h1=[];s.links=[];s.meta=[];s.int=None;s.buf='';s.ld=[];s.text=[];s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in BLOCS: s.text.append(' ')
        if t in('script','style'): s.skip+=1
        if t=='title': s.int='title';s.buf=''
        if t=='h1': s.int='h1';s.buf=''
        if t=='meta': s.meta.append(tuple(sorted((k,v) for k,v in a.items())))
        if t=='meta' and a.get('name')=='description': s.desc=a.get('content')
        if t=='a' and 'href' in a: s.links.append(a['href'])
        if t=='link' and a.get('rel') in('canonical','alternate'): s.links.append(('link',a.get('rel'),a.get('hreflang'),a.get('href')))
        if t=='script' and a.get('type')=='application/ld+json': s.int='ld';s.buf=''
    def handle_endtag(s,t):
        if t in BLOCS: s.text.append(' ')
        if t in('script','style'): s.skip-=1
        if s.int=='title' and t=='title': s.title=s.buf;s.int=None
        if s.int=='h1' and t=='h1': s.h1.append(' '.join(s.buf.split()));s.int=None
        if s.int=='ld' and t=='script': s.ld.append(s.buf);s.int=None
    def handle_data(s,d):
        if s.int: s.buf+=d
        if not s.skip: s.text.append(d)
def parse(p):
    x=P();x.feed(open(p,encoding='utf-8').read());return x
pa,pb=pages(A),pages(B)
print('pages',len(pa),len(pb),'identiques' if pa==pb else 'DIFF', set(pa)^set(pb))
bad={}
for p in pa:
    if p not in pb: continue
    a,b=parse(os.path.join(A,p)),parse(os.path.join(B,p))
    for k in('title','desc','h1','links','meta','ld'):
        if getattr(a,k)!=getattr(b,k): bad.setdefault(k,[]).append(p)
    ta=' '.join(''.join(a.text).split()); tb=' '.join(''.join(b.text).split())
    if ta!=tb: bad.setdefault('TEXTE_VISIBLE',[]).append(p)
print('champs differents:',{k:len(v) for k,v in bad.items()} or 'aucun')
for k,v in bad.items(): print(k,v[:10])
