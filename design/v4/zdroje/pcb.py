import random
R=random.Random(5)
W,H=1600,1000; G=20
occ=set(); paths=[]; vias=[]
dirs=[(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1),(0,-1),(1,-1)]
for n in range(150):
    x=R.randrange(2,W//G-2); y=R.randrange(2,H//G-2)
    if (x,y) in occ: continue
    d=R.randrange(8); 
    if d%2: d=(d+1)%8
    pts=[(x,y)]; occ.add((x,y)); L=R.randint(6,40)
    for s in range(L):
        if R.random()<0.12:
            d=(d+R.choice([1,-1]))%8
        dx,dy=dirs[d]; nx,ny=x+dx,y+dy
        if not(0<nx<W//G and 0<ny<H//G) or (nx,ny) in occ: break
        # avoid diagonal crossing
        if dx and dy and ((x+dx,y) in occ and (x,y+dy) in occ): break
        x,y=nx,ny; occ.add((x,y)); pts.append((x,y))
    if len(pts)<4: continue
    # simplify
    sp=[pts[0]]
    for i in range(1,len(pts)-1):
        a,b,c=pts[i-1],pts[i],pts[i+1]
        if (b[0]-a[0],b[1]-a[1])!=(c[0]-b[0],c[1]-b[1]): sp.append(b)
    sp.append(pts[-1])
    paths.append('M'+' '.join(f'{px*G},{py*G}' for px,py in sp))
    vias+= [pts[0],pts[-1]]
for k in range(14):
    x=R.randrange(3,W//G-6); y=R.randrange(3,H//G-5)
    vias.append(None)
pad=''.join(f'<circle cx="{x*G}" cy="{y*G}" r="4.5"/>' for p in vias if p for x,y in [p])
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><g fill="none" stroke="#121212" stroke-width="2" stroke-linejoin="round">{"".join(f"<path d=\"{d}\"/>" for d in paths)}</g><g fill="#ecebe6" stroke="#121212" stroke-width="2">{pad}</g></svg>'
open('/home/user/zemlicka/img/pcb.svg','w').write(svg)
print(len(paths), len(svg))
