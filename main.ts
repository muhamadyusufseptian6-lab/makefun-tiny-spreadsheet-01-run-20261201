import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const L=Math.floor,X=v=>v?.e,[D,V,R,N,A,U,C]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(c=>({e:c}));
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt()-64,+s.slice(1)];
function parse(src,nm){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(m=TOK.exec(src))ts.push(m);
const op=v=>ts[i]&&ts[i][5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const q=t[3].replaceAll('$','').split(':'),a=at(q[0]),b=at(q[1]||q[0]),g=['g',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],!q[1]];nm.push(g);return g;}
if(t[4]){const w=t[4].toUpperCase();
if(op('(')){i++;const a=[];if(!op(')')){a.push(cmp());while(op(','))a.push(cmp(i++));}i++;return['f',w,a];}
return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['m',w];}
const e=cmp();i++;return e;};
const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();while(op('%'))a=['p',a],i++;return a;};
const cmp=bin(bin(bin(bin(bin(un,'^'),'*/'),'+-'),'&'),'=<> <= >=');
return cmp();}
const W=(f,l,h)=>a=>a.length<l|a.length>h?V:f(a);
function workbook(text){
const M=new Map(),F2=[];
for(const l of text.split('\n')){if(!l)continue;const[ref,s]=l.split('\t'),[c,r]=at(ref),nm=[],x={c,r,ref};if(s[0]==='='){x.a=parse(s.slice(1),nm);x.nm=nm;F2.push(x);}else x.v=s[0]=="'"?s.slice(1):({TRUE:true,FALSE:false})[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);M.set(r*32+c,x);}
for(const x of F2){const s=[];for(const g of x.nm){const q=g[1];for(const f of F2)if(f.c>=q[0]&&f.c<=q[2]&&f.r>=q[1]&&f.r<=q[3])s.push(f);}x.dp=s;}
for(const f of F2){const s=new Set([f]),q=[...f.dp];let g;while(g=q.pop()){if(g===f){f.ci=1;break;}if(!s.has(g)){s.add(g);q.push(...g.dp);}}}
const get=(c,r)=>{const x=M.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.ci)return C;if(x.v===void 0)x.v=ev(x.a);return x.v;};
const K=v=>typeof v=='number';
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(typeof v!='string')return K(v)?v:v===null?0:X(v)?v:+v;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V;};
const toT=v=>K(v)?''+(+v.toPrecision(15)):typeof v=='string'?v:v===null?'':X(v)?v:v?'TRUE':'FALSE';
const toB=v=>{if(typeof v!='string')return X(v)?v:v===null?!1:K(v)?v!==0:v;return{TRUE:!0,FALSE:!1}[v.toUpperCase()]??V;};
const rk=v=>v===null?-1:K(v)?0:typeof v=='string'?1:2;
const nz=(v,o)=>v??(K(o)?0:typeof o=='string'?'':!1);
const ord=(a,b)=>{a=nz(a,b);b=nz(b,a);const x=rk(a),y=rk(b);return x-y?x<y?-1:1:x===1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0:Math.sign(+a-+b);};
const rc=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(X(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t){if(o*t<=0)f=k;else break;}else if(!o)return k;}return f;};
const gi=a=>{const v=toN(ev(a));return X(v)?v:Math.trunc(v);};
const fin=x=>isFinite(x)?x:U;
const ag=(a,f)=>{const o=[];for(const n of a){const q=rc(n);if(q)for(const v of all(q)){if(X(v))return v;K(v)&&o.push(v);}else{const v=toN(ev(n));if(X(v))return v;o.push(v);}}return f(o,o.reduce((s,v)=>s+v,0));};
const F={};
F.SUM=a=>ag(a,(x,s)=>fin(s));
F.AVERAGE=a=>ag(a,(x,s)=>x.length?fin(s/x.length):D);
F.MIN=a=>ag(a,x=>x.length?Math.min(...x):0);
F.MAX=a=>ag(a,x=>x.length?Math.max(...x):0);
F.COUNT=a=>{let n=0;for(const x of a){const q=rc(x);if(q)for(const v of all(q))K(v)&&n++;else{const v=ev(x);v!==null&&!X(toN(v))&&n++;}}return n;};
F.IF=W(a=>{const c=toB(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):!1;},2,3);
F.VLOOKUP=W(a=>{const v=ev(a[0]);if(X(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;const c=gi(a[2]);if(X(c))return c;const p=a[3]?toB(ev(a[3])):!0;if(X(p))return p;if(c<1||c>q[2]-q[0]+1)return c<1?V:R;const k=look(v,all([q[0],q[1],q[0],q[3]]),+p);return k<0?A:get(q[0]+c-1,q[1]+k);},3,4);
F.INDEX=W(a=>{const q=rc(a[0]);if(!q)return V;let r=gi(a[1]);if(X(r))return r;let c=a[2]?gi(a[2]):1;if(X(c))return c;if(!a[2]&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}return r<1||c<1?V:r>q[3]-q[1]+1||c>q[2]-q[0]+1?R:get(q[0]+c-1,q[1]+r-1);},2,3);
F.MATCH=W(a=>{const v=ev(a[0]);if(X(v))return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;let t=a[2]?gi(a[2]):1;if(X(t))return t;t=(t>0)-(t<0);if((q[3]-q[1])&&(q[2]-q[0]))return A;const k=look(v,all(q),t);return k<0?A:k+1;},2,3);
F.CONCAT=a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?all(q):[ev(x)]){const t=toT(v);if(X(t))return t;s+=t;}}return s;};
const sd=(a,l)=>{const t=toT(ev(a[0]));if(X(t))return t;const n=a[1]?gi(a[1]):1;if(X(n))return n;return n<0?V:l?t.slice(0,n):t.slice(-n||1/0);};
F.LEFT=W(a=>sd(a,1),1,2);F.RIGHT=W(a=>sd(a,0),1,2);
F.LEN=W(a=>{const t=toT(ev(a[0]));return X(t)?t:t.length;},1,1);
F.DATE=W(a=>{const p=a.map(gi),e=p.find(X);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return U;const t=y*12+m-1,yy=L(t/12),Y=yy>=0&&yy<100?yy+400:yy,s=(Date.UTC(Y,t-yy*12,d)+25569*864e5)/864e5-(Y>yy?146097:0);return s!==s||s<61||s>2958465?U:s;},3,3);
const pt=(a,k)=>{let n=toN(ev(a[0]));if(X(n))return n;if((n=L(n))<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
for(let i=0;i<3;i++)F[['YEAR','MONTH','DAY'][i]]=W(a=>pt(a,i),1,1);
function ev(n){switch(n[0]){
case'l':return n[1];
case'g':return n[2]?get(n[1][0],n[1][1]):V;
case'm':return N;
case'n':return n[1]==='+'?ev(n[2]):(x=>X(x)?x:-x)(toN(ev(n[2])));
case'p':return(x=>X(x)?x:x/100)(toN(ev(n[1])));
case'f':return(F[n[1]]||(()=>N))(n[2]);
case'b':return bi(n[1],ev(n[2]),ev(n[3]));}}
function bi(o,a,b){
if(o==='&')return((s,t)=>X(s)?s:X(t)?t:s+t)(toT(a),toT(b));
if('=<>'.includes(o[0])){if(X(a))return a;if(X(b))return b;const r=ord(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0;}
const x=toN(a),y=toN(b);if(X(x))return x;if(X(y))return y;
if(o==='^')return x===0?(y===0?U:y<0?D:0):(p=>p!==p?U:fin(p))(x**y);
return o==='/'?y===0?D:fin(x/y):fin(o==='+'?x+y:o==='-'?x-y:x*y);}
const fmt=v=>X(v)?v.e:v===!0||v===!1?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v);
return F2.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:!0});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
