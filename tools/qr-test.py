#!/usr/bin/env python3
"""
3.38.0：二维码编码器核对。用 Node 跑 assets/qr.js 生成点阵，再做两种互相独立的读回：
  ① 结构解码：按标准去掩码、取码字、反交织，逐块校验 Reed-Solomon 综合征为 0，再解析字节段——直接证明编码正确；
  ② 图像识别：放大成图片交给 OpenCV 的两个检测器识别（QRCodeDetector 对少数版本偶有漏检，任一检测器在任一倍率读出即算通过）。
依赖：Node.js、pip install opencv-python-headless numpy
用法：python3 tools/qr-test.py
"""
import json, os, subprocess, sys
import cv2, numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'qr.js'))
JS = r'''
const fs = require('fs'); eval(fs.readFileSync(process.argv[1], 'utf8'));
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const code = n => 'TMX1-' + Array.from({ length: n - 5 }, () => A[Math.floor(rnd() * 64)]).join('');
const texts = [];
for (let v = 1; v <= QRLite.MAX_VERSION; v++) { const c = QRLite.capacity(v); for (const n of [c, c - 1, Math.max(6, c - 9)]) texts.push(code(n)); }
for (let i = 0; i < 40; i++) texts.push(code(44)); // 5×5 网格配方码的实际长度
for (let i = 0; i < 20; i++) texts.push(code(60 + Math.floor(rnd() * 131)));
texts.push('铁锈战争地图');
console.log(JSON.stringify(texts.map(t => { const q = QRLite.encode(t); return { t, v: q.version, m: Array.from({ length: q.size }, (_, r) => Array.from({ length: q.size }, (_, c) => +q.get(r, c)).join('')) }; })));
let threw = false; try { QRLite.encode('x'.repeat(QRLite.capacity(QRLite.MAX_VERSION) + 1)); } catch { threw = true; }
if (!threw) process.exit(3);
'''
rows = json.loads(subprocess.run(['node', '-e', JS, ROOT], check=True, capture_output=True, text=True).stdout)
# 独立解码（不依赖图像识别）：去掩码、按之字形取码字、反交织、校验 RS 综合征、解析字节模式
M=[None,(10,1,16),(16,1,28),(26,1,44),(18,2,64),(24,2,86),(16,4,108),(18,4,124),(22,4,154),(22,5,182),(26,5,216),(30,5,254),(22,8,290),(22,9,334),(24,9,365),(24,10,415)]
AL={1:[],2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46],10:[6,28,50],11:[6,30,54],12:[6,32,58],13:[6,34,62],14:[6,26,46,66],15:[6,26,48,70]}
E=[0]*512;L=[0]*256;x=1
for i in range(255):
    E[i]=x;L[x]=i;x<<=1
    if x&256:x^=0x11d
for i in range(255,512):E[i]=E[i-255]
mul=lambda a,b:E[L[a]+L[b]] if a and b else 0
mask=[lambda r,c:(r+c)%2==0,lambda r,c:r%2==0,lambda r,c:c%3==0,lambda r,c:(r+c)%3==0,lambda r,c:(r//2+c//3)%2==0,lambda r,c:(r*c)%2+(r*c)%3==0,lambda r,c:((r*c)%2+(r*c)%3)%2==0,lambda r,c:((r+c)%2+(r*c)%3)%2==0]
def dec(r):
    v,m=r['v'],[[int(ch) for ch in l] for l in r['m']];n=len(m);assert n==17+4*v
    f=0
    for i,(a,b) in enumerate([(8,0),(8,1),(8,2),(8,3),(8,4),(8,5),(8,7),(8,8),(7,8),(5,8),(4,8),(3,8),(2,8),(1,8),(0,8)]): f=f<<1|m[a][b]
    f^=0x5412; assert f>>13==0,('ec',f>>13); k=(f>>10)&7
    fx=[[0]*n for _ in range(n)]
    for i in range(n): fx[6][i]=fx[i][6]=1
    for i in range(9):
        for j in range(9): fx[i][j]=1
        for j in range(8): fx[i][n-1-j]=1; fx[n-1-j][i]=1
    a=AL[v]
    for i in a:
        for j in a:
            if (i,j) in ((6,6),(6,a[-1]),(a[-1],6)): continue
            for p in range(-2,3):
                for q in range(-2,3): fx[i+p][j+q]=1
    if v>=7:
        for i in range(6):
            for j in range(3): fx[i][n-11+j]=fx[n-11+j][i]=1
    bits=[];c=n-1;up=True
    while c>0:
        if c==6:c-=1
        for t in range(n):
            y=n-1-t if up else t
            for d in (0,1):
                if not fx[y][c-d]: bits.append(m[y][c-d]^int(mask[k](y,c-d)))
        up=not up;c-=2
    cw=[int(''.join(map(str,bits[i:i+8])),2) for i in range(0,len(bits)//8*8,8)]
    ec,bl,tot=M[v];s=tot//bl;ns=bl-tot%bl;D=[[] for _ in range(bl)];p=0
    for i in range(s+1):
        for b in range(bl):
            if i<s or b>=ns: D[b].append(cw[p]);p+=1
    for i in range(ec):
        for b in range(bl): D[b].append(cw[p]);p+=1
    for b in D:
        for i in range(ec):
            z=0
            for y in b: z=mul(z,E[i])^y
            assert z==0,'syndrome'
    data=[y for b in D for y in b[:-ec]];bs=''.join(f'{y:08b}' for y in data);assert bs[:4]=='0100'
    cb=8 if v<10 else 16;ln=int(bs[4:4+cb],2)
    return bytes(int(bs[4+cb+8*i:12+cb+8*i],2) for i in range(ln)).decode(),k
bad, unread, seen = 0, 0, set()
for r in rows:
    seen.add(r['v'])
    if dec(r)[0] != r['t']: bad += 1; print('  FAIL 结构解码', r['v'], len(r['t']))
    m = np.pad(np.array([[0 if x == '1' else 255 for x in l] for l in r['m']], np.uint8), 4, constant_values=255)
    dets = [cv2.QRCodeDetector] + ([cv2.QRCodeDetectorAruco] if hasattr(cv2, 'QRCodeDetectorAruco') else [])
    ok = any(d().detectAndDecode(cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_NEAREST))[0] == r['t'] for s in (6, 4, 8, 5) for d in dets)
    if not ok: unread += 1; print('  FAIL 图像识别', r['v'], len(r['t']))
print(f'共 {len(rows)} 个二维码，覆盖版本 {min(seen)}～{max(seen)}：结构解码不一致 {bad} 个，图像识别失败 {unread} 个')
print('QR TEST ' + ('PASSED' if not (bad or unread) else 'FAILED')); sys.exit(1 if bad or unread else 0)
