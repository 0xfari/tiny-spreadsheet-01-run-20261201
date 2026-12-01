import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const isE=v=>typeof v=='string'&&v[0]=='#';
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(s){
 const t=[];let m,i=0;TOK.lastIndex=0;
 while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
 const op=v=>t[i]?.[5]==v;
 const bn=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
 const pr=()=>{
  const x=t[i++];
  if(x[1])return['l',+x[1]];
  if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
  if(x[3]){const[c,d]=x[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]),e=d||c;return['g',Math.min(c[0],e[0]),Math.min(c[1],e[1]),Math.max(c[0],e[0]),Math.max(c[1],e[1]),d?0:1]}
  if(x[4]){
   const w=x[4].toUpperCase();
   if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:'#NAME?'];
   const a=[];for(i++;!op(')');op(',')&&i++)a.push(cm());i++;return['f',w,a];
  }
  const e=cm();i++;return e;
 };
 const un=()=>{let a=op('-')||op('+')?['n',t[i++][5],un()]:pr();for(;op('%');i++)a=['p',a];return a};
 const cm=bn(bn(bn(bn(bn(un,'^'),'*/'),'+-'),'&'),'=<><><=>=');
 return cm();
}
let M,F,C,q;
const con=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:s!=''&&!isNaN(s)?+s:s;
const val=(c,r)=>{
 const x=M[r*32+c];
 if(!x)return null;
 if(!x.f)return x.v;
 if(C.has(x))return'#CIRC!';
 if(x.v===undefined)x.v=ev(x.a)??0;
 return x.v;
};
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?+v:(q=NT.exec(v))?+q[1]/(q[2]?100:1):'#VALUE!';
const T=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const B=v=>isE(v)?v:typeof v=='string'?(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:'#VALUE!':+v!==0;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{
 if(a===null)a=[0,'',false][rk(b)];
 if(b===null)b=[0,'',false][rk(a)];
 const x=rk(a),y=rk(b);
 if(x!=y)return(x>y)*2-1;
 if(x==1){a=a.toLowerCase();b=b.toLowerCase()}
 return(a>b)-(a<b);
};
const fin=x=>Number.isFinite(x)?x:'#NUM!';
const wh=v=>isE(v)?v:Math.trunc(v);
const Z=x=>wh(N(ev(x)));
const cellsOf=n=>{const o=[];for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push(val(c,r));return o};
const nums=a=>{const o=[];for(const n of a)for(const v of n[0]=='g'?cellsOf(n):[N(ev(n))]){if(isE(v))return v;if(typeof v=='number')o.push(v)}return o};
const look=(v,l,t)=>{let f=-1;const y=rk(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!=y)continue;const o=ord(x,v);if(o==0&&t==0)return k;if(t&&(t==1?o<=0:o>=0))f=k;else if(t)break}return f};
function side(a,l){
 const t=T(ev(a[0]));if(isE(t))return t;
 const n=a.length==2?Z(a[1]):1;if(isE(n))return n;
 if(n<0)return'#VALUE!';
 return l?t.slice(0,n):t.slice(t.length-n);
}
function part(a,k){
 let n=N(ev(a[0]));if(isE(n))return n;
 n=Math.floor(n);
 if(n<61||n>2958465)return'#NUM!';
 const D=new Date((n-25569)*864e5);
 return[D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()][k];
}
const FN={
 SUM:a=>{const x=nums(a);return isE(x)?x:fin(x.reduce((s,y)=>s+y,0))},
 AVERAGE:a=>{const x=nums(a);return isE(x)?x:x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):'#DIV/0!'},
 MIN:a=>{const x=nums(a);return isE(x)?x:x.length?Math.min(...x):0},
 MAX:a=>{const x=nums(a);return isE(x)?x:x.length?Math.max(...x):0},
 COUNT:a=>{let n=0;for(const x of a){const g=x[0]=='g';for(const v of g?cellsOf(x):[ev(x)])if(typeof v=='number'||!g&&(typeof v=='boolean'||typeof v=='string'&&NT.test(v)))n++}return n},
 IF:a=>{const c=B(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false},
 VLOOKUP:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return'#N/A';const y=a[1];const c=Z(a[2]);if(isE(c))return c;const p=a.length==4?B(ev(a[3])):true;if(isE(p))return p;if(c<1)return'#VALUE!';if(c>y[3]-y[1]+1)return'#REF!';const k=look(v,cellsOf([,y[1],y[2],y[1],y[4]]),p?1:0);if(k<0)return'#N/A';return val(y[1]+c-1,y[2]+k)},
 INDEX:a=>{const y=a[0];let r=Z(a[1]);if(isE(r))return r;let c=1;if(a.length==3){c=Z(a[2]);if(isE(c))return c}else if(y[2]==y[4]&&y[3]>y[1]){c=r;r=1}if(r<1||c<1)return'#VALUE!';if(r>y[4]-y[2]+1||c>y[3]-y[1]+1)return'#REF!';return val(y[1]+c-1,y[2]+r-1)},
 MATCH:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return'#N/A';const y=a[1];let t=1;if(a.length==3){t=Z(a[2]);if(isE(t))return t;t=Math.sign(t)}if(y[2]!=y[4]&&y[1]!=y[3])return'#N/A';const k=look(v,cellsOf(y),t);return k<0?'#N/A':k+1},
 CONCAT:a=>{let s='';for(const x of a){for(const v of x[0]=='g'?cellsOf(x):[ev(x)]){const t=T(v);if(isE(t))return t;s+=t}}return s},
 LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
 LEN:a=>{const t=T(ev(a[0]));return isE(t)?t:t.length},
 DATE:a=>{const v=a.map(Z);const e=v.find(isE);if(e)return e;const[y,m,d]=v;if(y<1900||y>9999)return'#NUM!';const s=Date.UTC(y,m-1,d)/864e5+25569;if(s<1)return'#NUM!';return s},
 YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)
};
function ev(n){
 const k=n[0];
 if(k=='l')return n[1];
 if(k=='g')return n[5]?val(n[1],n[2]):'#VALUE!';
 if(k=='n'){const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return isE(x)?x:-x}
 if(k=='p'){const x=N(ev(n[1]));return isE(x)?x:x/100}
 if(k=='f'){const f=FN[n[1]];return f?f(n[2]):'#NAME?'}
 const o=n[1],a=ev(n[2]),b=ev(n[3]);
 if(o=='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t}
 if('=<><><=>='.includes(o)){if(isE(a))return a;if(isE(b))return b;const r=ord(a,b);return r==0?(o=='='||o[1]=='='):r<0?o[0]=='<':o[0]=='>'||o=='<>'}
 const x=N(a);if(isE(x))return x;
 const y=N(b);if(isE(y))return y;
 if(o=='+')return fin(x+y);
 if(o=='-')return fin(x-y);
 if(o=='*')return fin(x*y);
 if(o=='/')return y==0?'#DIV/0!':fin(x/y);
 if(x==0&&y==0)return'#NUM!';
 if(x==0&&y<0)return'#DIV/0!';
 const p=Math.pow(x,y);
 return Number.isNaN(p)?'#NUM!':fin(p);
}
const fmt=v=>isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+v;
for(const id of fs.readdirSync(I).sort()){
 const D=I+'/'+id,W=O+'/'+id;M=[];const o=[];
 for(const l of fs.readFileSync(D+'/workbook.txt','utf8').split('\n')){
  if(!l)continue;
  const[r,s]=l.split('\t'),c=r.charCodeAt(0)-64,rr=+r.slice(1),x={c,r:rr};
  if(s[0]=='='){x.a=parse(s.slice(1));x.f=1;o.push([r,c,rr])}else x.v=con(s);
  M[rr*32+c]=x;
 }
 F=M.filter(x=>x&&x.f);
 F.forEach((f,i)=>f.i=i);
 const dp=F.map(f=>{const u=new Set();const w=n=>{if(n[0]=='g'){if(n[5]){const g=M[n[2]*32+n[1]];if(g&&g.f)u.add(g.i)}else for(const g of F)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])u.add(g.i)}else if(n[0]=='b'){w(n[2]);w(n[3])}else if(n[0]=='n')w(n[2]);else if(n[0]=='p')w(n[1]);else if(n[0]=='f')for(const a of n[2])w(a)};w(f.a);return[...u]});
 C=new Set();
 for(let i=0;i<F.length;i++){const sn=new Set,dfs=x=>x===i||!sn.has(x)&&(sn.add(x),dp[x].some(dfs));if(dp[i].some(dfs))C.add(F[i])}
 fs.mkdirSync(W,{recursive:true});
 fs.writeFileSync(W+'/values.txt',o.map(([r,c,rr])=>r+'\t'+fmt(val(c,rr))+'\n').join(''));
}
