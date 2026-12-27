// ENGINE: a real network, 64 numbers in, 48 + 32 neurons, 10 answers. No drawing code in here.
const SZ=[64,48,32,10],NTR=1000,NTE=250;
const RAW='@@DATA@@'.split('|'),LAB=[...RAW[1]].map(Number);
const PIX=(()=>{const b=atob(RAW[0]),o=new Float32Array(b.length*2);for(let i=0;i<b.length;i++){const v=b.charCodeAt(i);o[i*2]=(v>>4)/15;o[i*2+1]=(v&15)/15}return o})();
const digit=n=>PIX.slice(n*64,n*64+64);
// weights and biases sit in one list: wo = start of a layer's weights, bo = start of its biases
const wo=[],bo=[];let NP=0;for(let l=0;l<3;l++){wo[l]=NP;NP+=SZ[l]*SZ[l+1];bo[l]=NP;NP+=SZ[l+1]}
let seed=7;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const gauss=()=>{let s=0;for(let i=0;i<6;i++)s+=rand();return(s-3)*1.414};
// run the network. off = neurons switched off, written as "layer-number"
function run(W,x,off){const a=[x],z=[null];for(let l=0;l<3;l++){const n=SZ[l],m=SZ[l+1],s=new Float32Array(m),o=new Float32Array(m);
  for(let j=0;j<m;j++){let t=W[bo[l]+j];const r=wo[l]+j*n;for(let i=0;i<n;i++)t+=W[r+i]*a[l][i];s[j]=t;o[j]=l<2?(t>0&&!(off&&off.has(l+'-'+j))?t:0):t}
  if(l==2){let mx=Math.max(...s),q=0;for(let j=0;j<m;j++)q+=o[j]=Math.exp(s[j]-mx);for(let j=0;j<m;j++)o[j]/=q}a.push(o);z.push(s)}return{a,z}}
const best=p=>p.indexOf(Math.max(...p));
function accuracy(W){let k=0;for(let n=NTR;n<NTR+NTE;n++)k+=best(run(W,digit(n)).a[3])==LAB[n];return k/NTE}
const STOPS=[0,1,2,3,5,8,12,17,23,30,40,50,65,80,100,125,150,200,250,300,400,500,600,700,800,900,1000,1100,1200],BATCH=20;
// train step by step, keeping a copy of every weight at each stop on the timeline
function* train(){const W=new Float32Array(NP),G=new Float32Array(NP),M=new Float32Array(NP),R=new Float32Array(NP);
 for(let l=0;l<3;l++)for(let i=0;i<SZ[l]*SZ[l+1];i++)W[wo[l]+i]=gauss()*[.13,.17,.2][l];
 const save=()=>({W:W.slice(),acc:accuracy(W)});yield save();
 for(let s=1,k=1;k<STOPS.length;s++){G.fill(0);
  for(let b=0;b<BATCH;b++){const n=rand()*NTR|0,src=digit(n);let x=src;if(rand()<.5){const dx=(rand()*3|0)-1,dy=(rand()*3|0)-1;x=new Float32Array(64);for(let r=0;r<8;r++)for(let c=0;c<8;c++){const R=r-dy,C=c-dx;if(R>=0&&R<8&&C>=0&&C<8)x[r*8+c]=src[R*8+C]}}
   const{a}=run(W,x);let e=a[3].map((p,j)=>(p-(j==LAB[n]))/BATCH);
   for(let l=2;l>=0;l--){const N=SZ[l],d=new Float32Array(N);for(let j=0;j<SZ[l+1];j++){const g=e[j];if(!g)continue;G[bo[l]+j]+=g;const r=wo[l]+j*N;for(let i=0;i<N;i++){G[r+i]+=g*a[l][i];d[i]+=g*W[r+i]}}if(l)for(let i=0;i<N;i++)if(a[l][i]<=0)d[i]=0;e=d}}
  const q=1-Math.pow(.9,s),u=1-Math.pow(.99,s);for(let i=0;i<NP;i++){const g=G[i]+W[i]*.0015;M[i]=.9*M[i]+.1*g;R[i]=.99*R[i]+.01*g*g;W[i]-=.004*M[i]/q/(Math.sqrt(R[i]/u)+1e-8)}
  if(s==STOPS[k]){k++;yield save()}else if(s%10==0)yield null}}
// every small sum going into one neuron
const parts=(W,f,l,j)=>Array.from(f.a[l],(v,i)=>({i,v,w:W[wo[l]+j*SZ[l]+i],p:v*W[wo[l]+j*SZ[l]+i]}));
// for one labelled drawing: which way, and how strongly, each weight should move so the right answer's percentage goes up
function blame(W,x,label){const G=new Float32Array(NP),{a}=run(W,x);let e=a[3].map((p,j)=>(j==label)-p);
 for(let l=2;l>=0;l--){const N=SZ[l],d=new Float32Array(N);for(let j=0;j<SZ[l+1];j++){const g=e[j];if(!g)continue;G[bo[l]+j]+=g;const r=wo[l]+j*N;for(let i=0;i<N;i++){G[r+i]+=g*a[l][i];d[i]+=g*W[r+i]}}if(l)for(let i=0;i<N;i++)if(a[l][i]<=0)d[i]=0;e=d}
 return G}
