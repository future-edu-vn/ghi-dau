/* Ghi Dấu: lõi xử lý ảnh giấy tờ. Cùng một tệp chạy ở luồng nền (Worker) và ở trang chính khi máy cũ không có OffscreenCanvas. */
(()=>{
const nen=typeof WorkerGlobalScope!=="undefined";
const mk=(w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(nen)return new OffscreenCanvas(w,h);const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const jpg=(c,q=.88)=>c.convertToBlob?c.convertToBlob({type:"image/jpeg",quality:q}):new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("jpeg")),"image/jpeg",q));
/* ---------- Tìm mép giấy ---------- */
function findQuad(im){const k=220/Math.max(im.width,im.height),W=Math.round(im.width*k),H=Math.round(im.height*k),c=mk(W,H),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";if("filter"in x){x.filter="blur(1.2px)";x.drawImage(im,0,0,W,H)}else{const b=mk(W/2,H/2),y=b.getContext("2d");y.imageSmoothingQuality="high";y.drawImage(im,0,0,b.width,b.height);x.drawImage(b,0,0,W,H)}const d=x.getImageData(0,0,W,H).data;
  // Biên lấy theo kênh màu thay đổi mạnh nhất, để giấy trắng trên nền sáng màu vẫn thấy được
  const G=new Float32Array(W*H),A=new Float32Array(W*H);
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){let bg=0,bx=0,by=0;for(let q=0;q<3;q++){const p=(a,b)=>d[((j+b)*W+i+a)*4+q],gx=p(1,-1)+2*p(1,0)+p(1,1)-p(-1,-1)-2*p(-1,0)-p(-1,1),gy=p(-1,1)+2*p(0,1)+p(1,1)-p(-1,-1)-2*p(0,-1)-p(1,-1),g=Math.hypot(gx,gy);if(g>bg){bg=g;bx=gx;by=gy}}G[j*W+i]=bg;A[j*W+i]=Math.atan2(by,bx)}
  const sorted=Float32Array.from(G).sort(),th=Math.min(64,Math.max(32,sorted[Math.floor(sorted.length*.85)])),E=new Uint8Array(W*H);
  for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const n=j*W+i,g=G[n];if(g<th)continue;const a=A[n],dx=Math.round(Math.cos(a)),dy=Math.round(Math.sin(a));if(g>=G[n+dy*W+dx]&&g>=G[n-dy*W-dx])E[n]=1}
  const T=180,R=Math.ceil(Math.hypot(W,H)),acc=new Float32Array(T*(2*R+1)),co=[],si=[];for(let t=0;t<T;t++){co[t]=Math.cos(t*Math.PI/T);si[t]=Math.sin(t*Math.PI/T)}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!E[n])continue;const t0=Math.round(A[n]*T/Math.PI);for(let q=-4;q<=4;q++){const t=((t0+q)%T+T)%T;acc[t*(2*R+1)+Math.round(i*co[t]+j*si[t])+R]++}}
  const V=[],Hh=[];for(let it=0;it<26;it++){let b=0,bi=0;for(let n=0;n<acc.length;n++)if(acc[n]>b){b=acc[n];bi=n}if(b<Math.min(W,H)*.12)break;const t=Math.floor(bi/(2*R+1)),r=bi%(2*R+1)-R;(t<45||t>135?V:Hh).push([t,r]);
    for(let a=-7;a<=7;a++){let tt=t+a,rr=r;if(tt<0){tt+=T;rr=-r}else if(tt>=T){tt-=T;rr=-r}for(let q=-6;q<=6;q++){const m=rr+q+R;if(m>=0&&m<=2*R)acc[tt*(2*R+1)+m]=0}}}
  const X=([t,r],[u,s])=>{const D=co[t]*si[u]-si[t]*co[u];return Math.abs(D)<.2?null:[(r*si[u]-s*si[t])/D,(s*co[t]-r*co[u])/D]};
  const sup=(a,b)=>{const n=Math.max(8,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])));let h=0;for(let i=0;i<=n;i++){const px=Math.round(a[0]+(b[0]-a[0])*i/n),py=Math.round(a[1]+(b[1]-a[1])*i/n);let ok=0;for(let q=-2;q<=2&&!ok;q++)for(let w=-2;w<=2;w++){const xx=px+w,yy=py+q;if(xx>=0&&yy>=0&&xx<W&&yy<H&&E[yy*W+xx]){ok=1;break}}h+=ok}return h/(n+1)};
  let best=null,bs=0;const mg=W*.03,inn=p=>p&&p[0]>-mg&&p[1]>-mg&&p[0]<W+mg&&p[1]<H+mg;
  for(let a=0;a<V.length;a++)for(let b=a+1;b<V.length;b++)for(let c=0;c<Hh.length;c++)for(let e=c+1;e<Hh.length;e++){let q=[X(V[a],Hh[c]),X(V[b],Hh[c]),X(V[b],Hh[e]),X(V[a],Hh[e])];if(!q.every(inn))continue;q=sortQ(q);const ar=area(q)/(W*H);if(ar<.12)continue;
    const L=[0,1,2,3].map(i=>Math.hypot(q[i][0]-q[(i+1)%4][0],q[i][1]-q[(i+1)%4][1]));if(Math.min(...L)<Math.min(W,H)*.2||L[0]/L[2]>2.2||L[2]/L[0]>2.2||L[1]/L[3]>2.2||L[3]/L[1]>2.2)continue;
    const s=[0,1,2,3].map(i=>sup(q[i],q[(i+1)%4])),mn=Math.min(...s),av=(s[0]+s[1]+s[2]+s[3])/4;if(mn<.45||av<.62)continue;const sc=(av*.6+mn*.4)*Math.pow(ar,.5);if(sc>bs){bs=sc;best=q}}
  return best&&best.map(([a,b])=>[Math.min(1,Math.max(0,(a+.5)/W)),Math.min(1,Math.max(0,(b+.5)/H))])}
const area=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
const sortQ=q=>{const cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4,o=[...q].sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));let k=0;o.forEach((p,i)=>{if(p[0]+p[1]<o[k][0]+o[k][1])k=i});return[0,1,2,3].map(i=>o[(k+i)%4])};
const FULL=()=>[[0,0],[1,0],[1,1],[0,1]],isFull=q=>q.every((p,i)=>Math.abs(p[0]-FULL()[i][0])+Math.abs(p[1]-FULL()[i][1])<.004);

/* ---------- Nắn phẳng và lọc ---------- */
function solve(A,b){const n=8;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}return b.map((v,i)=>v/A[i][i])}
function flat(im,q,max=2200){const iw=im.width,ih=im.height,P=q.map(p=>[p[0]*iw,p[1]*ih]),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let w=Math.max(D(P[0],P[1]),D(P[3],P[2])),h=Math.max(D(P[0],P[3]),D(P[1],P[2]));const k=Math.min(1,max/Math.max(w,h));w=Math.max(8,Math.round(w*k));h=Math.max(8,Math.round(h*k));const o=mk(w,h),c=o.getContext("2d",{willReadFrequently:true});
  if(isFull(q)){c.imageSmoothingQuality="high";c.drawImage(im,0,0,w,h);return o}
  const sk=Math.min(1,3000/Math.max(iw,ih)),s=mk(iw*sk,ih*sk),sc=s.getContext("2d",{willReadFrequently:true});sc.drawImage(im,0,0,s.width,s.height);const SW=s.width,SH=s.height,sd=sc.getImageData(0,0,SW,SH).data,dst=[[0,0],[w,0],[w,h],[0,h]],A=[],b=[];
  dst.forEach(([x,y],i)=>{const u=P[i][0]*sk,v=P[i][1]*sk;A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)});const m=solve(A,b),out=c.createImageData(w,h),od=out.data;
  for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){const z=m[6]*x+m[7]*y+1;let u=(m[0]*x+m[1]*y+m[2])/z,v=(m[3]*x+m[4]*y+m[5])/z;u=u<0?0:u>SW-1.01?SW-1.01:u;v=v<0?0:v>SH-1.01?SH-1.01:v;const i=u|0,j=v|0,fx=u-i,fy=v-j,p=(j*SW+i)*4,r=p+SW*4;const wa=(1-fx)*(1-fy),wb=fx*(1-fy),wc=(1-fx)*fy,we=fx*fy;od[n]=sd[p]*wa+sd[p+4]*wb+sd[r]*wc+sd[r+4]*we;od[n+1]=sd[p+1]*wa+sd[p+5]*wb+sd[r+1]*wc+sd[r+5]*we;od[n+2]=sd[p+2]*wa+sd[p+6]*wb+sd[r+2]*wc+sd[r+6]*we;od[n+3]=255}
  c.putImageData(out,0,0);return o}
/* Có giống trang giấy không: nền sáng, ít màu, phủ gần hết khung, và phần tối là nét chữ mảnh chứ không phải mảng lớn.
   Cảnh thường mà làm trắng nền thì cháy sáng, nổi hạt */
function giay(cv){const k=Math.min(1,640/Math.max(cv.width,cv.height)),W=Math.max(20,Math.round(cv.width*k)),H=Math.max(20,Math.round(cv.height*k)),c=mk(W,H),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(cv,0,0,W,H);const d=x.getImageData(0,0,W,H).data,S=20,cw=Math.floor(W/S),ch=Math.floor(H/S),L=new Float32Array(W*H),o=[];for(let n=0;n<L.length;n++)L[n]=d[n*4]*.3+d[n*4+1]*.59+d[n*4+2]*.11;
  for(let y=0;y<ch;y++)for(let i=0;i<cw;i++){const l=[];for(let b=0;b<S;b++)for(let a=0;a<S;a++)l.push((y*S+b)*W+i*S+a);l.sort((a,b)=>L[a]-L[b]);const n=l[Math.floor(l.length*.85)],p=n*4,m=Math.max(d[p],d[p+1],d[p+2]);o.push({b:L[n],s:m?(m-Math.min(d[p],d[p+1],d[p+2]))/m:0,m:0})}
  const t=o.map(v=>v.b).sort((a,b)=>a-b)[Math.floor(o.length*.9)],D=new Uint8Array(W*H);for(let y=0;y<ch*S;y++)for(let i=0;i<cw*S;i++){const n=y*W+i,b=o[Math.floor(y/S)*cw+Math.floor(i/S)].b;if(L[n]<Math.max(b*.7,t*.42))D[n]=1}
  // Độ dày nét: đoạn tối ngắn nhất theo chiều ngang hoặc dọc
  const R=new Uint16Array(W*H).fill(9999),quet=(A,B,at)=>{for(let a=0;a<A;a++)for(let b=0;b<B;){if(!D[at(a,b)]){b++;continue}let e=b;while(e<B&&D[at(a,e)])e++;for(let q=b;q<e;q++){const n=at(a,q);if(e-b<R[n])R[n]=e-b}b=e}};quet(H,W,(a,b)=>a*W+b);quet(W,H,(a,b)=>b*W+a);
  let toi=0,manh=0;for(let n=0;n<D.length;n++)if(D[n]){toi++;if(R[n]<=8){manh++;const v=o[Math.min(ch-1,Math.floor(n/W/S))*cw+Math.min(cw-1,Math.floor(n%W/S))];v.m++}}
  const g=o.filter(v=>v.b>t*.5&&v.s<.4),n=g.filter(v=>v.m>5).length,kq={t,nen:g.length/o.length,chu:n/Math.max(1,g.length),manh:manh/Math.max(1,toi),o:o.map((v,n)=>[(n%cw+.5)*S/W,(Math.floor(n/cw)+.5)*S/H,v.m>5])};kq.la=t>50&&kq.nen>=.82&&kq.chu>=.06&&kq.manh>=.7;return kq}
function filter(cv,f){if(!f)return cv;const W=cv.width,H=cv.height,c=cv.getContext("2d",{willReadFrequently:true}),im=c.getImageData(0,0,W,H),d=im.data;
  if(f===2){for(let i=0;i<d.length;i+=4){const v=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=d[i+1]=d[i+2]=v}c.putImageData(im,0,0);return cv}
  // Ước lượng màu giấy từng vùng rồi chia để khử bóng, làm trắng nền
  const gs=Math.max(12,Math.round(Math.max(W,H)/40)),gw=Math.ceil(W/gs)+1,gh=Math.ceil(H/gs)+1,g=[0,1,2].map(()=>new Float32Array(gw*gh));
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const h=[0,1,2].map(()=>new Uint16Array(32));let n=0;for(let j=Math.max(0,(y-.5)*gs|0);j<Math.min(H,(y+.5)*gs);j+=2)for(let i=Math.max(0,(x-.5)*gs|0);i<Math.min(W,(x+.5)*gs);i+=2){const p=(j*W+i)*4;h[0][d[p]>>3]++;h[1][d[p+1]>>3]++;h[2][d[p+2]>>3]++;n++}for(let q=0;q<3;q++){let s=0,v=31;for(;v>0;v--){s+=h[q][v];if(s>=n*.15)break}g[q][y*gw+x]=n?v*8+6:230}}
  const mx=(a,fn)=>{const o=new Float32Array(a.length);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const l=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=Math.min(gw-1,Math.max(0,x+i)),yy=Math.min(gh-1,Math.max(0,y+j));l.push(a[yy*gw+xx])}o[y*gw+x]=fn(l)}return o},avg=l=>l.reduce((a,b)=>a+b)/9,top=l=>Math.max(...l);
  for(let q=0;q<3;q++)g[q]=mx(mx(g[q],top),avg);
  // Vùng tối hơn hẳn phần giấy sáng thì chỉ làm sáng có mức, để không khuếch đại hạt nhiễu
  const sg=Float32Array.from(g[1]).sort(),san=Math.max(40,sg[Math.floor(sg.length*.9)]*.42);
  // Bảng tra sẵn thay cho phép lũy thừa ở từng điểm ảnh; màu giấy nội suy dần theo hàng, không tạo mảng tạm
  const T=new Uint8ClampedArray(2049);for(let i=0;i<=2048;i++){const v=i/1024;T[i]=f===3?Math.min(1,Math.max(0,(v-.6)/.16))*255:255*Math.pow(Math.min(1,Math.max(0,(v-.12)/.8)),1.25)}
  const [g0,g1,g2]=g,R=new Float32Array(gw*3);
  for(let y=0,n=0;y<H;y++){const gy=y/gs,j=Math.min(gh-2,gy|0),fy=gy-j,k=j*gw;for(let i=0;i<gw;i++){R[i*3]=g0[k+i]+(g0[k+gw+i]-g0[k+i])*fy;R[i*3+1]=g1[k+i]+(g1[k+gw+i]-g1[k+i])*fy;R[i*3+2]=g2[k+i]+(g2[k+gw+i]-g2[k+i])*fy}
    for(let i=0,x=0;x<W;i++){const m=i*3,e=i>=gw-2?W:Math.min(W,(i+1)*gs);let a=R[m],b=R[m+1],q=R[m+2];const da=(R[m+3]-a)/gs,db=(R[m+4]-b)/gs,dq=(R[m+5]-q)/gs;
      for(;x<e;x++,n+=4){let u=d[n]*1024/(a<san?san:a),v=d[n+1]*1024/(b<san?san:b),w=d[n+2]*1024/(q<san?san:q);if(f===3)u=v=w=u*.3+v*.59+w*.11;d[n]=T[u>2048?2048:u|0];d[n+1]=T[v>2048?2048:v|0];d[n+2]=T[w>2048?2048:w|0];a+=da;b+=db;q+=dq}}}
  c.putImageData(im,0,0);return cv}
const turn=(cv,r)=>{r=((r%360)+360)%360;if(!r)return cv;const s=r%180!==0,o=mk(s?cv.height:cv.width,s?cv.width:cv.height),c=o.getContext("2d");c.translate(o.width/2,o.height/2);c.rotate(r*Math.PI/180);c.drawImage(cv,-cv.width/2,-cv.height/2);return o};

/* Mép tìm được có đáng tin không. Ngoài mép vẫn còn chữ thì đó là đường kẻ trong trang; trong mép không giống giấy thì là cảnh thường */
const trong=(q,x,y)=>{let r=false;for(let i=0,j=3;i<4;j=i++)if(q[i][1]>y!==q[j][1]>y&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r};
function tuTim(im,max,giu){const q=findQuad(im),a=flat(im,FULL(),max),ga=giay(a);if(!q)return{q:FULL(),pg:a,la:ga.la};if(ga.la){const n=ga.o.filter(([x,y])=>!trong(q,x,y));if(n.length>ga.o.length*.05&&n.filter(v=>v[2]).length>n.length*.15)return{q:FULL(),pg:a,la:true}}const b=flat(im,q,max);const lb=giay(b).la;return lb||giu?{q,pg:b,la:lb}:{q:FULL(),pg:a,la:ga.la}}
/* Một trang: đọc ảnh gốc, tìm mép nếu cần, nắn, lọc, nén. Trả về cả ảnh nhỏ để hiện ngay */
async function page({raw,q,f=0,rot=0,scan=false,giu=false,max=2200}){const im=await createImageBitmap(raw);try{let pg;if(!q&&scan){const v=tuTim(im,max,giu);q=v.q;pg=v.pg;if(!v.la)f=0}else{q=q||FULL();pg=flat(im,q,max)}const c=turn(filter(pg,f),rot),k=Math.min(1,420/Math.max(c.width,c.height)),t=mk(c.width*k,c.height*k),x=t.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(c,0,0,t.width,t.height);const[out,th]=await Promise.all([jpg(c,f===3?.8:.9),jpg(t,.8)]);return{q,f,out,th}}finally{im.close()}}
const quad=async({im,raw})=>{const b=im||await createImageBitmap(raw);try{return findQuad(b)}finally{b.close?.()}};
const XL={giay,flat,findQuad,mk,jpg,turn,sortQ,isFull,FULL,page,quad};
if(nen)onmessage=async e=>{const{id,op,a}=e.data;try{postMessage({id,v:await XL[op](a)})}catch(x){postMessage({id,e:String(x?.message||x)})}};else window.XL=XL;
})();
