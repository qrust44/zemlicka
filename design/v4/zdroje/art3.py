def f(v): return ('%.1f'%v).rstrip('0').rstrip('.')
def build():
    tr=open('traces3.frag').read()
    rows=["..www..",".w...w.","w.a.a.w","wwwwwww"]
    dots=''.join(f'<rect class="{"cl-a" if c=="a" else "cl-w"}" x="{1040-23+x*6.8:.1f}" y="{330-18+y*6.8:.1f}" width="5.4" height="5.4"/>' for y,r in enumerate(rows) for x,c in enumerate(r) if c!='.')
    pins=''.join(f'<path class="pin" d="M{1040+o},{270}v-7M{1040+o},{390}v7M{980},{330+o}h-7M{1100},{330+o}h7"/>' for o in [(i-4)*13 for i in range(9)])
    def cross(x,y): return f'<path class="cross" d="M{x-10},{y}h20M{x},{y-10}v20"/><circle class="cross" cx="{x}" cy="{y}" r="4.5"/>'
    def hole(x,y): return f'<g class="hole"><circle cx="{x}" cy="{y}" r="15"/><circle class="h-in" cx="{x}" cy="{y}" r="7"/><path d="M{x-21},{y}h42M{x},{y-21}v42"/></g>'
    def fid(x,y): return f'<g class="fid"><circle cx="{x}" cy="{y}" r="11"/><circle class="f-in" cx="{x}" cy="{y}" r="4.5"/></g>'
    def silk(x,y,t,a='start'): return f'<text class="silk" x="{x}" y="{y}" text-anchor="{a}">{t}</text>'
    def res(x,y,name,vert=False):
        # 0805 footprint: two pads + outline
        if vert: return f'<g class="fp"><rect class="pad" x="{x-6}" y="{y-13}" width="12" height="9"/><rect class="pad" x="{x-6}" y="{y+4}" width="12" height="9"/><rect class="ol" x="{x-9}" y="{y-16}" width="18" height="32"/></g>'+silk(x+14,y+4,name)
        return f'<g class="fp"><rect class="pad" x="{x-13}" y="{y-6}" width="9" height="12"/><rect class="pad" x="{x+4}" y="{y-6}" width="9" height="12"/><rect class="ol" x="{x-16}" y="{y-9}" width="32" height="18"/></g>'+silk(x,y-15,name,'middle')
    # BGA pad grid
    bga=''.join(f'<circle class="ball{" hot" if (i,j) in [(1,1),(4,2),(5,4),(2,3)] else ""}" cx="{682+i*15}" cy="{668+j*15}" r="4.3"/>' for i in range(6) for j in range(5))
    bga=f'<g class="bga"><rect class="ol" x="669" y="655" width="101" height="86"/><path class="ol" d="M669,667L681,655"/>{bga}</g>'+silk(669,764,'U3')
    # second chip U2 (orange)
    u2p=''.join(f'<path class="pin" d="M{1312+k*17},604v-10M{1312+k*17},716v10"/>' for k in range(8))
    u2=(f'<g class="chip2">{u2p}<rect class="body2" x="1296" y="604" width="150" height="112"/>'
        f'<circle class="dot1" cx="1312" cy="620" r="4"/><text class="u2t" x="1371" y="668" text-anchor="middle">U2</text>'
        f'<text class="u2s" x="1371" y="690" text-anchor="middle">MCU·01</text></g>')+silk(1296,582,'U2')
    # small traces from U2 (yellow) leaving bottom of canvas
    u2tr=''.join(f'<path class="t y" data-g="u" d="M{1312+k*17},726V{760+k*6}L{1312+k*17-40-k*0},{800+k*6}V930"/>' for k in [])  # placeholder
    yt=[]
    for n,k in enumerate([0,2,5,7]):
        x=1312+k*17
        yt.append(f'<path class="t y" data-g="u" d="M{x},726V{750+n*10}L{x-28},{778+n*10}V{908}"/>')
    yt.append('<path class="t y" data-g="u" d="M1446,640H1490L1520,610V540"/><circle class="via y" data-g="u" cx="1520" cy="540" r="3.4"/>')
    yt.append('<path class="t y" data-g="u" d="M1446,676H1560V930"/>')
    # pin header J2
    j2=''.join(f'<rect class="{"pad sq" if (k,r)==(0,0) else "pad rnd"}" x="{1470+k*16-5}" y="{770+r*16-5}" width="10" height="10" rx="{0 if (k,r)==(0,0) else 5}"/>' for k in range(6) for r in range(2))
    j2=f'<g class="fp">{j2}<rect class="ol" x="1458" y="758" width="100" height="40"/></g>'+silk(1458,814,'J2')
    # ribbon cable into J1 on board edge
    cols=['#e8247a','#ff5a1f','#f5c400','#00a86b','#2357ff','#7a3cff','#121212','#9b9a93']
    rib=''.join(f'<path class="rib" stroke="{c}" d="M-40,{838+k*6}H618"/>' for k,c in enumerate(cols))
    j1=f'<g class="j1"><rect class="jb" x="610" y="826" width="40" height="70"/><rect class="jl" x="618" y="832" width="6" height="58"/></g>'+silk(658,822,'J1')
    # dimension line on top
    dim=('<g class="dim"><path d="M1236,56v36M1560,56v36M1236,76H1560"/><path class="ar" d="M1236,76l10,-4v8zM1560,76l-10,-4v8z"/></g>'
         '<text class="silk dimt" x="1398" y="68" text-anchor="middle">88,00</text>')
    leaders=[('a',928,72,800,100),('b',1499,138,1468,112),('c',866,778,800,800),('d',684,478,760,600)]
    L=''.join(f'<g class="callout" data-g="{g}"><path class="ldr" d="M{x1},{y1}L{x2},{y2}"/><circle class="lp" cx="{x2}" cy="{y2}" r="3"/></g>' for g,x1,y1,x2,y2 in leaders)
    bars=''.join(f'<rect x="{x}" y="0" width="{w}" height="22"/>' for x,w in [(0,2),(4,1),(7,3),(12,1),(15,1),(18,4),(24,1),(27,2),(31,1),(34,3),(39,1),(42,2),(46,1),(49,1)])
    return f'''<svg class="art-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>
<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse" x="630" y="0"><circle cx="10" cy="10" r=".9" class="gd"/></pattern>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0V8" class="hatch"/></pattern>
</defs>
<g class="board"><rect class="pcb" x="630" y="-40" width="1100" height="980"/><rect class="pcb-grid" x="630" y="-40" width="1100" height="980"/>
<path class="keep" d="M654,-40V940"/></g>
<g class="ax">
<path class="dash" d="M1540,-20V920"/>
<circle class="rd" cx="1540" cy="170" r="4"/><circle class="rd" cx="1540" cy="190" r="4"/><circle class="rd" cx="1540" cy="470" r="4"/>

<path class="tri" d="M1533,260h14l-7,9z"/><path class="tri" d="M1533,280h14l-7,9z"/><path class="tri" d="M1533,300h14l-7,9z"/>
</g>

{hole(668,44)}{hole(668,806)}
{fid(1290,860)}
{res(726,104,'R12')}{res(780,50,'C7')}{res(1190,560,'R4',True)}{res(1250,520,'C3')}
<g class="tp"><circle cx="1200" cy="470" r="8"/><circle class="tp-in" cx="1200" cy="470" r="3"/></g>{silk(1214,474,'TP3')}
{bga}
{dim}
<g class="traces">
{tr}
{''.join(yt)}
</g>
{rib}{j1}
{u2}{j2}
<g class="chip">{pins}<rect class="body" x="980" y="270" width="120" height="120"/><rect class="edge" x="987" y="277" width="106" height="106"/>{dots}<text class="chip-t" x="1040" y="370" text-anchor="middle">JŽ·2026</text></g>
{silk(970,262,'U1','end')}
{cross(1300,500)}{cross(500,770)}
{L}
<g class="bars" transform="translate(1474 846)">{bars}</g>

</svg>'''
