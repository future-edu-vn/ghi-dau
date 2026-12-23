/* Ghi Dấu: quay video có dấu. Mỗi khung hình được vẽ kèm dấu rồi nén H.264 bằng chip của máy, âm thanh AAC, đóng gói MP4.
   Trên Android tệp được ghi dần xuống bộ nhớ trong lúc quay, nên video dài không làm đầy RAM. */
{
const G=window.GD,{$,st,tr,toast,store}=G,X=G.x,NAT=window.NAT,V=X.V,TOI=600;let q=null,dangLuu=false;
const lib=()=>window.Mp4Muxer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src="lib/mp4-muxer.js";s.onload=ok;s.onerror=()=>no(new Error("mp4-muxer"));document.head.append(s)});
const wc=()=>typeof VideoEncoder!=="undefined"&&typeof VideoFrame!=="undefined",mr=()=>typeof MediaRecorder!=="undefined"&&!!HTMLCanvasElement.prototype.captureStream;
const ms=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(Math.floor(s%60)).padStart(2,"0")}`,ve=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
async function maHinh(W,H,br){for(const codec of["avc1.640028","avc1.4d0028","avc1.42e028","avc1.42001f"]){const c={codec,width:W,height:H,bitrate:br,framerate:30,latencyMode:"realtime",avc:{format:"avc"}};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}return null}
async function maTieng(sr,ch){if(typeof AudioEncoder==="undefined"||typeof MediaStreamTrackProcessor==="undefined")return null;for(const[codec,m]of[["mp4a.40.2","aac"],["opus","opus"]]){const c={codec,sampleRate:sr,numberOfChannels:ch,bitrate:96000};try{if((await AudioEncoder.isConfigSupported(c)).supported)return[c,m]}catch{}}return null}
/* Tiếng trên Android: gom PCM khoảng 1/4 giây một lần rồi nhờ bộ nén AAC của hệ điều hành */
const b64=u=>XT.b64(u),un=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function amMay(s,sr){await NAT.am({bat:true,tanSo:sr,kenh:1});let gom=[],n=0,k=0,asc=null,Q=Promise.resolve();
  const xong=x=>{if(x.asc)asc=un(x.asc);for(const f of x.ds||[]){const u=un(f),t=Math.round(k++*1024e6/sr);s.mx.addAudioChunkRaw(u,"key",t,Math.round(1024e6/sr),asc?{decoderConfig:{codec:"mp4a.40.2",numberOfChannels:1,sampleRate:sr,description:asc}}:undefined)}};
  const day=het=>{const u=new Uint8Array(n*2),v=new DataView(u.buffer);let o=0;for(const g of gom)for(let i=0;i<g.length;i++,o+=2)v.setInt16(o,Math.max(-1,Math.min(1,g[i]))*32767,true);gom=[];n=0;Q=Q.then(()=>NAT.am({data:b64(u),het})).then(xong).catch(x=>{s.loiAm||=x});return Q};
  return{vao(a){const P=a.format.endsWith("planar"),m=a.numberOfFrames,c=P?1:a.numberOfChannels,x=a.format.startsWith("f32")?new Float32Array(m*c):a.format.startsWith("s16")?new Int16Array(m*c):null;if(!x){a.close();throw new Error("pcm "+a.format)}a.copyTo(x,{planeIndex:0});const g=new Float32Array(m),q=x instanceof Int16Array?1/32768:1;for(let i=0;i<m;i++)g[i]=x[i*c]*q;a.close();gom.push(g);n+=m;if(n>=sr/4)day(false)},het:()=>day(true)}}
/* Khung ra: theo tỉ lệ đang chọn và hướng cầm máy, cạnh chia hết cho 8 để mọi chip nén được */
function khoi(ngan){const b=$("box"),R=b.clientWidth/b.clientHeight,tr8=x=>Math.max(16,Math.round(x/8)*8),W=R<1?ngan:tr8(ngan*R),H=R<1?tr8(ngan/R):ngan,rot=X.tiltNow(),o=rot%180;return{R,W,H,rot,FW:o?H:W,FH:o?W:H}}
function veKhung(){const s=q,c=s.c,{W,H,FW,FH,rot,R}=s.k,t=G.now(),g=Math.floor(t/1000);if(g!==s.g){s.g=g;s.d=G.luc();s.dc.clearRect(0,0,FW,FH);X.stamp(s.dc,FW,FH,{...s.d,note:s.snap.note,giay:true,st:s.snap,logo:s.logo})}
  const vw=V.videoWidth,vh=V.videoHeight;let w=vw,h=w/R;if(h>vh){h=vh;w=h*R}w/=X.zoom;h/=X.zoom;c.save();if(rot){c.translate(FW/2,FH/2);c.rotate(rot*Math.PI/180);c.translate(-W/2,-H/2)}if(X.facing==="user"&&st.oMir){c.translate(W,0);c.scale(-1,1)}if(s.snap.filt)c.filter=X.FLT[s.snap.filt];c.drawImage(V,(vw-w)/2,(vh-h)/2,w,h,0,0,W,H);c.restore();c.drawImage(s.dau,0,0)}
async function quay(){if(q||dangLuu||!X.stream)return;await lib();let mic=null;if(st.oMic)try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}})}catch{toast(tr("koMic"))}
  let k=khoi(st.vq),cv=wc()?await maHinh(k.FW,k.FH,st.vq>720?8e6:4e6):null;if(!cv&&wc()&&st.vq>720){k=khoi(720);cv=await maHinh(k.FW,k.FH,4e6)}
  const e=ve(k.FW,k.FH),dau=ve(k.FW,k.FH),s={k,e,c:e.getContext("2d",{alpha:false}),dau,dc:dau.getContext("2d"),g:-1,snap:{...st,logo:""},logo:X.logo,mic,t0:0,n:0,loi:null,ghi:Promise.resolve(),id:"v"+Date.now()};q=s;
  try{if(cv)await batWC(s,cv);else if(mr())batMR(s);else throw new Error("koVd")}catch(x){q=null;mic?.getTracks().forEach(t=>t.stop());X.loi(x);return toast(tr(x.message==="koVd"?"koVd":"fail"))}
  s.dau0=G.luc();$("app").classList.add("quay");$("vT0").hidden=false;$("vT0").textContent="00:00";NAT?.sang(true).catch(()=>{});s.dem=setInterval(()=>{const t=(performance.now()-s.t0)/1000;$("vT0").textContent=ms(t);if(t>=TOI||s.loi)dung()},250);try{navigator.vibrate?.(40)}catch{}lap(s)}
/* Lấy khung theo nhịp camera, không quá 30 khung mỗi giây */
function lap(s){let cu=-99;const f=()=>{if(q!==s||s.het)return;const t=performance.now();if(t-cu>=30&&V.videoWidth&&V.readyState>=2){cu=t;try{khungMoi(s,t)}catch(x){s.loi||=x}}cho()},cho=()=>V.requestVideoFrameCallback?V.requestVideoFrameCallback(f):requestAnimationFrame(f);f();s.canh=setInterval(()=>{if(performance.now()-cu>400)f()},400)}
function khungMoi(s,t){if(s.enc&&s.enc.encodeQueueSize>5)return;veKhung();if(!s.bia){s.bia=new Promise(r=>s.e.toBlob(r,"image/jpeg",.88))}if(s.enc){const v=new VideoFrame(s.e,{timestamp:Math.max(0,Math.round((t-s.t0)*1000)),duration:33333}),kf=!s.kf||t-s.kf>=2000;if(kf)s.kf=t;s.enc.encode(v,{keyFrame:kf});v.close()}s.n++}
async function batWC(s,cv){const M=window.Mp4Muxer,tk=s.mic?.getAudioTracks()[0],se=tk?.getSettings()||{};let rd=null,dau1=null,au=null;
  /* Thông số thật của micro chỉ biết chắc ở gói đầu tiên */
  if(tk&&typeof MediaStreamTrackProcessor!=="undefined")try{rd=new MediaStreamTrackProcessor({track:tk}).readable.getReader();dau1=(await Promise.race([rd.read(),new Promise(r=>setTimeout(()=>r({}),1500))])).value||null;if(dau1){if(NAT?.am)au=[{sampleRate:dau1.sampleRate,numberOfChannels:1},"aac",await amMay(s,dau1.sampleRate).catch(()=>null)];if(!au?.[2])au=await maTieng(dau1.sampleRate,dau1.numberOfChannels)}}catch{}
  if(tk&&!au){dau1?.close();dau1=null;rd?.cancel().catch(()=>{});rd=null;toast(tr("koMic"))}
  /* Android: ghi dần xuống máy. Web: giữ trong bộ nhớ */
  s.dich=NAT?new M.StreamTarget({chunked:true,chunkSize:1048576,onData:(u,p)=>{const b=u.slice();s.ghi=s.ghi.then(()=>NAT.ghi(s.id,b,p)).catch(x=>{s.loi||=x})}}):new M.ArrayBufferTarget();
  const mx=s.mx=new M.Muxer({target:s.dich,fastStart:false,firstTimestampBehavior:"cross-track-offset",video:{codec:"avc",width:cv.width,height:cv.height},...(au?{audio:{codec:au[1],sampleRate:au[0].sampleRate,numberOfChannels:au[0].numberOfChannels}}:{})});
  s.enc=new VideoEncoder({output:(c,m)=>{try{mx.addVideoChunk(c,m)}catch(x){s.loi||=x}},error:x=>{s.loi||=x}});s.enc.configure(cv);s.t0=performance.now();
  const doc=async f=>{for(;;){const{value,done}=await rd.read();if(done||!value)break;if(s.het){value.close();break}f(value)}};
  if(au?.[2]){s.rd=rd;s.amN=au[2];s.amN.vao(dau1);s.amX=doc(a=>s.amN.vao(a)).catch(x=>{s.loiAm||=x})}
  else if(au){s.am=new AudioEncoder({output:(c,m)=>{try{mx.addAudioChunk(c,m)}catch(x){s.loi||=x}},error:x=>{s.loiAm||=x}});s.am.configure(au[0]);s.rd=rd;const goc=dau1.timestamp;const gui=a=>{const ts=a.timestamp-goc,n=new AudioData({format:a.format,sampleRate:a.sampleRate,numberOfFrames:a.numberOfFrames,numberOfChannels:a.numberOfChannels,timestamp:Math.max(0,ts),data:chepAm(a)});a.close();if(s.am.state==="configured")s.am.encode(n);n.close()};
    gui(dau1);s.amX=doc(gui).catch(x=>{s.loiAm||=x})}}
const chepAm=a=>{const P=a.format.endsWith("planar"),n=P?a.numberOfChannels:1,k=[];let t=0;for(let i=0;i<n;i++){const z=a.allocationSize({planeIndex:i});k.push(z);t+=z}const b=new Uint8Array(t);t=0;for(let i=0;i<n;i++){a.copyTo(b.subarray(t,t+k[i]),{planeIndex:i});t+=k[i]}return b};
/* Máy cũ không có bộ nén trực tiếp: dùng bộ ghi có sẵn của trình duyệt */
function batMR(s){const str=s.e.captureStream(30);s.mic?.getAudioTracks().forEach(t=>str.addTrack(t));const m=["video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=h264,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!m)throw new Error("koVd");s.ds=[];s.rec=new MediaRecorder(str,{mimeType:m,videoBitsPerSecond:4e6});s.rec.ondataavailable=e=>e.data.size&&s.ds.push(e.data);s.rec.onerror=e=>{s.loi||=e.error||new Error("MediaRecorder")};s.rec.start(1000);s.t0=performance.now()}
async function dung(){const s=q;if(!s||s.het)return;s.het=true;const dai=(performance.now()-s.t0)/1000,cuoi=G.luc();clearInterval(s.dem);clearInterval(s.canh);q=null;dangLuu=true;$("app").classList.remove("quay");$("vT0").textContent=tr("luuV");try{navigator.vibrate?.(40)}catch{}
  try{let vb=null,ext="mp4",mime="video/mp4";if(s.enc){if(s.enc.state==="configured")await s.enc.flush();s.rd?.cancel().catch(()=>{});await Promise.race([s.amX,new Promise(r=>setTimeout(r,800))]);if(s.amN)await Promise.race([s.amN.het(),new Promise(r=>setTimeout(r,4000))]);if(s.am?.state==="configured")await s.am.flush().catch(()=>{});s.mic?.getTracks().forEach(t=>t.stop());if(s.loi)throw s.loi;if(s.loiAm)X.loi(s.loiAm);s.mx.finalize();await s.ghi;if(s.loi)throw s.loi;if(!NAT)vb=new Blob([s.dich.buffer],{type:mime})}
    else{await new Promise(r=>{s.rec.onstop=r;s.rec.state==="inactive"?r():s.rec.stop()});s.mic?.getTracks().forEach(t=>t.stop());if(s.loi)throw s.loi;mime=s.rec.mimeType.split(";")[0];ext=mime.endsWith("mp4")?"mp4":"webm";vb=new Blob(s.ds,{type:mime})}
    if(!s.n)throw new Error("Video không có khung hình");const d={...s.dau0,note:s.snap.note},bia=await s.bia,ten=X.nameOf(d.t,d.z,d.dc)+"."+ext;let uri="",ky="",co=vb?.size||0;
    if(NAT){if(vb)s.id=await NAT.gui1(vb);if(ext==="mp4")try{const h=await NAT.bam(s.id);co=h.n;const an=s.snap.sGps===false,g=x=>x.gps&&!an?[x.gps.lat,x.gps.lon,x.gps.acc||0]:null,ma=XT.maMoi(),dv={loai:"vd",ma,t:+d.t,t2:+cuoi.t,s:Math.round(dai*10)/10,z:d.z,xt:!!d.xt,g:g(d),g2:g(cuoi),an:!!(an&&(d.gps||cuoi.gps)),dc:s.snap.sPlace===false?"":d.dc||"",app:X.ban()},hop=await XT.hopVd(dv,h.bam,NAT.ky);if(hop){await NAT.ghi(s.id,hop,h.n);ky=ma}}catch(x){X.loi(x)}
      uri=await NAT.luu1(s.id,ten,mime,st.folder);vb=null}
    await X.luuV({d,bia,uri,vb,s:dai,ten,ky,co});toast(tr("saved"))}
  catch(x){console.warn(x);X.loi(x instanceof Error?x:new Error("video: "+(x?.message||x)));toast(tr("fail"));s.mic?.getTracks().forEach(t=>t.stop())}
  finally{try{s.enc?.state!=="closed"&&s.enc?.close();s.am?.state!=="closed"&&s.am?.close()}catch{}s.e.width=s.dau.width=0;dangLuu=false;$("vT0").hidden=true;NAT?.sang(false).catch(()=>{})}}
/* Rời app thì dừng và lưu phần đã quay */
document.addEventListener("visibilitychange",()=>{if(document.hidden&&q)dung()});
window.VD={quay,dung,dang:()=>!!q,ban:()=>dangLuu,duoc:()=>wc()||mr()};
}
