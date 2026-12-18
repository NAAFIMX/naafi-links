# Pasa la información de Bandcamp (bc.json) a generador/fichas.json: separa los créditos y limpia los textos.
# Queda como referencia de cómo se armó; al sacar algo nuevo basta con sumar su entrada a generador/fichas.json.
import json,re,datetime as dt
D=json.load(open('/home/claude/bc.json'));O={}
EXTRA=json.load(open('/home/claude/paquetes.json'))
R=r'(?:(?:additional|creative|graphic|cover|art|visual|press|album|executive|vinyl|digital|track|capa|foto|fotos|director|diseño|design)\W+(?:\w+\W+)?)?(?:produc\w*|composi\w*|compos\w*|mix\w*|mezcla|mast\w*|art|arte|artwork|photo\w*|foto\w*|design\w*|diseño|direct\w*|letra|curat\w*|written\W?by|featuring|engineer\w*|compilado|supported|jersey|track|capa|cover)\b'
def cred(s):
    o=[]
    for l in re.sub(r'\r\n?','\n',s or '').split('\n'):
        l=re.sub(r'\s+',' ',l.replace('\ufeff','')).strip()
        if not l or re.fullmatch(r'(N\.?A\.?A\.?F\.?I\.?|.*\bNF\s?\d+).{0,40}',l) and re.search(r'\d',l) and ':' not in l and not re.search('cat\. no',l,re.I) :continue
        m=re.match(r'^([^:]{2,60}?)\s*:\s*(.+)$',l) if not re.match('https?:',l) else None
        if m and m[1].count(' ')>7:m=None
        m=m or re.match(rf'^({R}[^:–—]{{0,30}}?)\s+[x–—-]\s+(.+)$',l,re.I) or re.match(rf'^({R}(?:[ ,&]+(?:and )?\w+){{0,5}}? (?:by|por|in))\s+(.+)$',l,re.I) or re.match(r'^(Master)\s+(Imaabs)$',l)
        if m:o.append([m[1].strip(' -'),m[2].strip()])
        elif o and o[-1][0] and (re.match(r'^[(/@]|cortes|courtesy|photo|foto|\d|®|there forever',l,re.I)):o[-1][1]+='\n'+l.lstrip('/ ').strip()
        else:o.append(['',l])
    return o
for k,d in D.items():
    id=('album=' if k[0]=='a' else 'track=')+k[1:]
    x=re.sub(r'\r\n?','\n',(d['ab'] or EXTRA.get(k,'')).replace('\ufeff','')).strip()
    # textos que solo repiten el título, el número o el año
    if len(x)<70 and not x.endswith('.'):x=''
    x=re.sub(r'\nNF\d+$','',x)
    c=cred(d['cr']);n=lambda s:re.sub(r'\W','',s.lower())
    c=[y for y in c if y[0] or n(d['t']) not in n(y[1])]
    fx=lambda z:re.sub(r'\bLAO\b','Lao',z).replace('Bustamente','Bustamante').replace('Productiona','Production').replace('Jijhad','Jihad')
    x=fx(x);c=[[fx(a[:1].upper()+a[1:]),fx(b)] for a,b in c if not(b=='Lechuga Zafiro' and not a) and b!='THANK YOU']
    c=[['Artwork by','Antonio Vega Macotela - '+b] if a=='Artwork by Antonio Vega Macotela' else [a,b] for a,b in c]
    O[id]={'f':str(dt.datetime.fromtimestamp(d['r'],dt.UTC).date()) if d['r'] else '','x':x,'c':c,'l':[[fx(re.sub(r'\s+',' ',a).strip()),s] for a,s,_ in d['c']]}
json.dump(O,open('/home/claude/naafi-links/generador/fichas.json','w'),ensure_ascii=False,indent=0)
if __name__=='__main__':
    for k,v in O.items():
        if v['c']:print('##',D[k[0]+k.split('=')[1]]['t'],' ¦ '.join((a+' => ' if a else '[] ')+b.replace('\n',' ⏎ ') for a,b in v['c'])[:420])
