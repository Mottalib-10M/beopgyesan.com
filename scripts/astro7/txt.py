# Texte visible d'une page (hors script/style), une phrase par ligne. Usage : txt.py page.html
import sys
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.t=[]; s.k=0
    def handle_starttag(s,t,a):
        if t in('script','style'): s.k+=1
    def handle_endtag(s,t):
        if t in('script','style'): s.k-=1
    def handle_data(s,d):
        if not s.k: s.t.append(d)
p=P(); p.feed(open(sys.argv[1]).read()); print(' '.join(''.join(p.t).split()).replace('. ','.\n'))
