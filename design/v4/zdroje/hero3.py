import random, json
R=random.Random(21)
cx,cy,hs=1040,330,60
def f(v): return ('%.1f'%v).rstrip('0').rstrip('.')
sides={'a':(0,-1),'b':(1,0),'c':(0,1),'d':(-1,0)}
reach={'a':330,'b':620,'c':600,'d':215}
n=9; sp=13
traces=[]
for g,(dx,dy) in sides.items():
    bend0=R.randint(18,26)
    Ls={m:reach[g]*(1-m*0.16)*R.uniform(0.85,1.05) for m in range(5)}
    for i in range(n):
        o=i-(n-1)//2
        if dx: x0,y0=cx+dx*hs, cy+o*sp
        else: x0,y0=cx+o*sp, cy+dy*hs
        pts=[(x0,y0)]
        x,y=x0+dx*bend0,y0+dy*bend0; pts.append((x,y))
        k=abs(o)*15; s=1 if o>0 else -1
        if k:
            if dx: x,y=x+dx*k,y+s*k
            else: x,y=x+s*k,y+dy*k
            pts.append((x,y))
        L=Ls[abs(o)]*R.uniform(.9,1.0)
        if dx: x+=dx*L
        else: y+=dy*L
        pts.append((x,y))
        if abs(o)>=1 and R.random()<0.8:
            k2=R.randint(20,90)*s
            if dx: x,y=x+dx*abs(k2),y+k2
            else: x,y=x+k2,y+dy*abs(k2)
            pts.append((x,y))
            L2=R.randint(20,120)
            if dx: x+=dx*L2
            else: y+=dy*L2
            pts.append((x,y))
        traces.append((g,i,pts))
special={}
D=[]; ends={}
for g,i,pts in traces:
    d='M'+' '.join(f'{f(x)},{f(y)}' for x,y in pts)
    cls='t' + (' ink' if i%3==1 else '')
    D.append(f'<path class="{cls}" data-g="{g}" d="{d}"/>')
    ex,ey=pts[-1]; ends[g+str(i)]=(round(ex),round(ey))
    if -10<ex<1610 and -10<ey<910:
        D.append(f'<circle class="via" data-g="{g}" cx="{f(ex)}" cy="{f(ey)}" r="3.4"/>')
open('traces3.frag','w').write('\n'.join(D))
print(json.dumps(ends))
