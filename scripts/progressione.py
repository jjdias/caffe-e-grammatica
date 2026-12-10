import re,glob,os,sys
# Lista usos de gramática antes da unidade em que ela é ensinada.
# Uso: python3 scripts/progressione.py   (os resultados são sinais para revisar, não erros certos)
base=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','content','corso','a1')
# (taught in unit, label, regex)
checks=[
 (13,'passato prossimo', r"\b(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete)\s+(già\s+|mai\s+|ancora\s+)?\w+(ato|ata|ati|ate|uto|uta|uti|ito|ita|iti|ite)\b"),
 (14,'particípio irregular', r"\b(ho|hai|ha|abbiamo|avete|hanno)\s+(già\s+)?(fatto|detto|preso|messo|visto|letto|scritto|aperto|chiuso|bevuto|chiesto|risposto|perso)\b"),
 (12,'modal', r"\b(posso|puoi|può|possiamo|potete|possono|voglio|vuoi|vuole|vogliamo|volete|vogliono|devo|devi|deve|dobbiamo|dovete|devono)\b"),
 (11,'reflexivo', r"\b(mi|ti|si|ci|vi)\s+(sveglio|svegli|sveglia|alzo|alzi|alza|alziamo|vesto|veste|lavo|lava|riposo|riposa|siedo|siede|sento|senti|sente|diverto|diverte|preparo|prepara|trovo|trova|chiami|chiama|chiamo)\b"),
 (10,'piacere', r"\b(piace|piacciono)\b"),
 (8,'possessivo', r"\b(il|la|i|le)\s+(mio|mia|miei|mie|tuo|tua|tuoi|tue|suo|sua|suoi|sue|nostro|nostra|nostri|nostre|vostro|vostra)\b|\b(mio|mia|tuo|tua|suo|sua)\s+(madre|padre|marito|moglie|fratello|sorella)\b"),
 (6,'irregular presente', r"\b(vado|vai|va|andiamo|andate|vanno|faccio|fai|fa|facciamo|fanno|vengo|vieni|viene|veniamo|vengono|esco|esci|esce|usciamo|escono|dico|dice|bevo|beve|sto|stai|sta)\b"),
]
def text(p):
    s=open(p).read()
    s=re.sub(r'\{/\*.*?\*/\}','',s,flags=re.S)
    return s
for d in sorted(glob.glob(base+'/[01]*')):
    n=int(os.path.basename(d)[:2])
    for f in sorted(glob.glob(d+'/*.mdx'))+sorted(glob.glob(d+'/palestra.yaml')):
        if 'grammatica' in f and False: pass
        lines=text(f).split('\n')
        for i,l in enumerate(lines,1):
            for (u,lab,rx) in checks:
                if n<u:
                    for m in re.finditer(rx,l,flags=re.I):
                        # glossed?
                        pre=l[:m.start()]
                        glossed = pre.count('<G')>pre.count('</G>')
                        if lab=='passato prossimo' and m.group(1).lower() in('è','sono','sei','siamo','siete') and re.match(r'\w+(ato|uto|ito)$',m.group(0).split()[-1]) and m.group(0).split()[-1].lower() in ('stato','nato','pronto','molto','tutto','contento','aperto','chiuso','seduto','seduta','sposato','sposata','sposati','felicita','italiano','italiana','italiani','gratuito','perfetto','stanco','preferito','preferita','arrivato','benvenuto','benvenuti','benvenuta'):
                            if m.group(0).split()[-1].lower() not in('arrivato','nato','stato'): continue
                        print(f"U{n:02d} {os.path.basename(f)}:{i} [{lab}{' (glossado)' if glossed else ''}] {m.group(0)!r}  ::  {l.strip()[:110]}")
