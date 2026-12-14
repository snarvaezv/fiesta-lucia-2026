// «Fin de gira»: riff de rock original para la invitación. CC0 1.0 (dominio público). Ver audio/LICENCIA.txt.
// Riff de rock original, sintetizado desde cero (sin muestras de terceros).
const fs=require('fs');
const SR=44100, BPM=132, beat=60/BPM, bars=16, dur=bars*4*beat;
const N=Math.ceil(dur*SR), L=new Float32Array(N), R=new Float32Array(N);
let seed=1; const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)*2-1;
const add=(buf,i,v)=>{ if(i>=0&&i<N) buf[i]+=v; };
function kick(t,g=1){const s=Math.floor(t*SR);let ph=0;for(let i=0;i<SR*0.35;i++){const tt=i/SR;const f=45+110*Math.exp(-tt*28);ph+=2*Math.PI*f/SR;const v=Math.sin(ph)*Math.exp(-tt*9)*0.9*g;add(L,s+i,v);add(R,s+i,v);}}
function snare(t,g=1){const s=Math.floor(t*SR);let lp=0,ph=0;for(let i=0;i<SR*0.25;i++){const tt=i/SR;const n=rnd();lp+=0.45*(n-lp);const hp=n-lp;ph+=2*Math.PI*190/SR;const v=(hp*0.55*Math.exp(-tt*16)+Math.sin(ph)*0.35*Math.exp(-tt*30))*g;add(L,s+i,v*0.95);add(R,s+i,v);}}
function hat(t,g=1,open=false){const s=Math.floor(t*SR);let lp=0;const d=open?7:40;for(let i=0;i<SR*(open?0.3:0.06);i++){const tt=i/SR;const n=rnd();lp+=0.7*(n-lp);const v=(n-lp)*0.18*Math.exp(-tt*d)*g;add(L,s+i,v*0.8);add(R,s+i,v*1.1);}}
function crash(t){const s=Math.floor(t*SR);let lp=0;for(let i=0;i<SR*1.6;i++){const tt=i/SR;const n=rnd();lp+=0.6*(n-lp);const v=(n-lp)*0.22*Math.exp(-tt*2.6);add(L,s+i,v*1.1);add(R,s+i,v*0.8);}}
const NOTE={E2:82.41,F2:87.31,G2:98.0,A2:110.0,B2:123.47,C3:130.81,D3:146.83};
// guitarra: acorde de quinta, sierras desafinadas, saturación y filtro
function chord(t,root,len,mute,g=1){const s=Math.floor(t*SR),n=Math.floor(len*SR);const fr=[root,root*1.4983,root*2];const det=[1,1.004,0.996];let lp1=0,lp2=0;const ph=new Array(9).fill(0).map(()=>Math.random());
 for(let i=0;i<n+SR*0.05;i++){const tt=i/SR;let x=0;let k=0;for(const f of fr)for(const d of det){ph[k]=(ph[k]+f*d/SR)%1;x+=(ph[k]*2-1);k++;}
  x/=9;const rel=i<n?1:Math.max(0,1-(i-n)/(SR*0.05));const env=(mute?Math.exp(-tt*14)*0.8+0.2*Math.exp(-tt*3):Math.exp(-tt*0.8))*Math.min(1,tt*400)*rel;
  let y=Math.tanh(x*9)*env;const c=mute?0.18:0.32;lp1+=c*(y-lp1);lp2+=c*(lp1-lp2);const v=lp2*0.33*g;add(L,s+i,v);add(R,s+Math.floor(SR*0.012)+i,v*0.92);}}
function bass(t,f,len,g=1){const s=Math.floor(t*SR),n=Math.floor(len*SR);let ph=0,lp=0;for(let i=0;i<n;i++){const tt=i/SR;ph=(ph+f/2/SR)%1;const x=Math.tanh((ph<0.5?1:-1)*1.5+Math.sin(2*Math.PI*ph)*0.6);lp+=0.06*(x-lp);const env=Math.min(1,tt*300)*Math.min(1,(n-i)/(SR*0.01))*(0.75+0.25*Math.exp(-tt*6));const v=lp*0.32*env*g;add(L,s+i,v);add(R,s+i,v);}}
// riff: 8 pasos de corchea por compás. [nota|null, mute?, acento]
const E=NOTE.E2,G=NOTE.G2,A=NOTE.A2,D=NOTE.D3,B=NOTE.B2,C=NOTE.C3;
const riffA=[[E,0,1,2],[null],[E,1],[E,1],[G,0,1,1],[A,0,1,2],[null],[E,1]];
const riffB=[[E,0,1,2],[null],[E,1],[E,1],[D,0,1,1],[C,0,1,1],[B,0,1,1],[G,1]];
const riffC=[[A,0,1,2],[null],[A,1],[A,1],[G,0,1,1],[D,0,1,2],[null],[A,1]];
const plan=[riffA,riffB,riffA,riffC];
const e=beat/2;
for(let b=0;b<bars;b++){const t0=b*4*beat;const r=plan[b%4];const intro=b<2;
 for(let s=0;s<8;s++){const st=r[s];if(!st||st[0]==null)continue;const [f,mute,acc,len]=[st[0],!!st[1],st[2]||0,st[3]||1];chord(t0+s*e,f,e*len*0.95,mute,acc?1.1:0.85);if(!intro)bass(t0+s*e,f,e*len*0.9);}
 if(intro){ if(b===1){for(let k=0;k<4;k++)snare(t0+(2+k*0.5)*beat,0.5+k*0.15);} continue; }
 if(b%4===0)crash(t0);
 for(let q=0;q<4;q++){ if(q%2===0)kick(t0+q*beat); else snare(t0+q*beat); }
 kick(t0+2.5*beat,0.8);
 for(let s=0;s<8;s++)hat(t0+s*e,s%2?0.7:1,s===7&&b%4===3);
 if(b%4===3){snare(t0+3.5*beat,0.7);snare(t0+3.75*beat,0.8);}
}
// normalizar y suavizar el empalme del bucle
let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
const g=0.89/pk, fade=Math.floor(SR*0.02);
const out=Buffer.alloc(44+N*4);
out.write('RIFF',0);out.writeUInt32LE(36+N*4,4);out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);out.writeUInt32LE(SR,24);out.writeUInt32LE(SR*4,28);out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/fade);out.writeInt16LE(Math.round(Math.max(-1,Math.min(1,Math.tanh(L[i]*g*1.1)*f))*32767),44+i*4);out.writeInt16LE(Math.round(Math.max(-1,Math.min(1,Math.tanh(R[i]*g*1.1)*f))*32767),46+i*4);}
fs.writeFileSync(process.argv[2]||'rock.wav',out);console.log('seg',dur.toFixed(1));
