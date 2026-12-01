"""Extract every Guides/*.docx from the WeTransfer zip into paragraph lists (line breaks split)."""
import sys, zipfile, io, json, re
from xml.etree import ElementTree as ET
sys.stdout.reconfigure(encoding="utf-8")
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
def para_lines(p):
    buf=[""]
    for el in p.iter():
        if el.tag==W+'t': buf[-1]+=el.text or ''
        elif el.tag in (W+'br',W+'cr'): buf.append("")
        elif el.tag==W+'tab': buf[-1]+=' '
    return [re.sub(r'[⁠​]','',b).replace('•','').strip() for b in buf if b.strip()]
zf=zipfile.ZipFile(sys.argv[1]); out={}
for n in zf.namelist():
    if n.endswith('.docx') and '/Guides/' in n:
        doc=zipfile.ZipFile(io.BytesIO(zf.read(n)))
        body=ET.fromstring(doc.read('word/document.xml')).find(W+'body')
        lines=[]
        for p in body.iter(W+'p'): lines+= [l for l in para_lines(p) if l]
        out[n.split('/')[-1].replace('.docx','')]=lines
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print({k:len(v) for k,v in out.items()})
