/* Kịch bản tự bấm trên máy ảo iPhone. Chỉ có trong bản thử (dung.py với THU=1). Máy ảo không có camera nên dùng cảnh vẽ thay.
   Kết quả ghi vào Caches/ghidau/thu để máy chủ thử đọc; dòng "ANH ten" báo máy chủ chụp màn hình. */
(()=>{
const ds=[],E=i=>document.getElementById(i),D=t=>new Promise(r=>setTimeout(r,t));
const ghi=async d=>{ds.push(d);console.log("THU "+d);const u=new TextEncoder().encode(ds.join("\n")+"\n");await NAT.ghi("thu",u,0).catch(()=>{})};
const C=async(f,ten,ms=20000)=>{const t=Date.now()+ms;while(Date.now()<t){const v=await f();if(v)return v;await D(150)}throw new Error("Hết giờ: "+ten)};
const X=()=>document.querySelectorAll("dialog[open]").forEach(d=>d.close());
const anh=async t=>{await ghi("ANH "+t);await D(3500)};
const buoc=async(ten,f)=>{try{const r=await f();await ghi("ĐẠT  "+ten+" | "+(r??""))}catch(e){await ghi("HỎNG "+ten+" | "+(e?.message||e)+" | "+String(e?.stack||"").slice(0,300).replace(/\n/g," > "))}};
addEventListener("error",e=>ghi("LỖI TRANG "+e.message+" "+(e.filename||"").split("/").pop()+":"+e.lineno));addEventListener("unhandledrejection",e=>ghi("LỖI TRANG "+(e.reason?.message||e.reason)));
const w0=console.warn;console.warn=(...a)=>{ghi("CẢNH BÁO "+a.map(e=>e?.message?e.name+": "+e.message+" "+String(e.stack||"").slice(0,300).replace(/\n/g," > "):String(e)).join(" "));w0(...a)};
/* Camera và micro giả */
const c=document.createElement("canvas");c.width=1080;c.height=1440;const x=c.getContext("2d");let n=0;
const ve=()=>{const g=x.createLinearGradient(0,0,0,1440);g.addColorStop(0,"#8fc4de");g.addColorStop(1,"#6d7a55");x.fillStyle=g;x.fillRect(0,0,1080,1440);x.fillStyle="#efcf8e";x.fillRect(180,520,720,560);x.fillStyle="#a9492f";x.beginPath();x.moveTo(120,520);x.lineTo(540,280);x.lineTo(960,520);x.fill();x.fillStyle="#5f7f8c";for(let i=0;i<3;i++)x.fillRect(260+i*210,620,140,150);x.fillStyle="#7a4632";x.fillRect(460,840,160,240);x.fillStyle="#fff";x.beginPath();x.arc(120+(n++*9)%840,180,46,0,7);x.fill()};
ve();setInterval(ve,33);let ac;
/* Máy ảo có camera giả của Apple nhưng toàn màu xám. Từ bài bộ lọc trở đi dùng cảnh vẽ; micro vẫn là micro giả của Apple */
const g0=MediaDevices.prototype.getUserMedia,camVe=()=>{MediaDevices.prototype.getUserMedia=async function(o){return o.video?c.captureStream(30):g0.call(this,o)}};
/* Theo dõi bộ nén trong lúc quay */
{const V0=window.VideoEncoder;window.VideoEncoder=class extends V0{constructor(i){let k=0,cf="";super({error:e=>{ghi("NÉN lỗi "+cf+" "+e.message);i.error(e)},output:(c,m)=>{if(!k++)ghi("NÉN khung đầu "+cf+" "+c.type+" "+c.timestamp+" "+JSON.stringify(Object.keys(m?.decoderConfig||{})));i.output(c,m)}});this.dat=c=>cf=c.codec+" "+c.width+"x"+c.height}configure(c){this.dat(c);super.configure(c)}}}
/* Đo riêng bộ nén H.264 */
const nen=async(codec,w,h)=>{let k=0,loi="";const e=new VideoEncoder({output:()=>{k++},error:x=>{loi=x.message}});e.configure({codec,width:w,height:h,bitrate:4e6,framerate:30,latencyMode:"realtime",avc:{format:"avc"}});for(let i=0;i<8;i++){const v=new VideoFrame(c,{timestamp:i*33333});e.encode(v,{keyFrame:!i});v.close();await D(20)}await Promise.race([e.flush().catch(x=>{loi=x.message}),D(5000)]);try{e.close()}catch{}return codec.slice(5)+" "+w+"x"+h+": "+k+loi};
const ghiMR=async()=>{const m=["video/mp4;codecs=avc1,mp4a.40.2","video/mp4"].find(x=>MediaRecorder.isTypeSupported(x)),r=new MediaRecorder(c.captureStream(30),{mimeType:m});let n=0;r.ondataavailable=e=>{n+=e.data.size};r.start(1000);await D(3000);await Promise.race([new Promise(o=>{r.onstop=o;r.stop()}),D(8000)]);return m+": "+n+" byte"};
if(!localStorage.getItem("ghidau.huongdan"))localStorage.setItem("ghidau.huongdan","1");
const kiem=async uri=>{const u=await NAT.nguon(uri),b=await(await fetch(u)).blob(),k=await XT.kiem(new File([b],"x"));return[b.size,k.kq,(k.w||[]).join("+")]};
const chup=async()=>{const n=GD.mem().length;const co=()=>GD.mem().length>n;E("shot").click();await C(co,"",20000).catch(async()=>{await ghi("CHẬM bấm chụp 20 giây chưa có ảnh: "+JSON.stringify({camera:!!GD.x.stream,rong:GD.x.V.videoWidth,san:GD.x.V.readyState,an:document.hidden,bao:E("toast").textContent}));E("shot").click();await C(co,"ảnh vào Album",40000)});const p=GD.mem()[0];await C(()=>GD.mem()[0].uri,"lưu vào Ảnh",30000);return p};
addEventListener("load",async()=>{await ghi("BẮT ĐẦU "+Object.keys(window.Capacitor?.Plugins||{})+" "+!!window.NAT);await D(3000);
  await ghi("MÁY "+JSON.stringify(await NAT.loi())+" | "+JSON.stringify({webcodecs:typeof VideoEncoder,tieng:typeof MediaStreamTrackProcessor,recorder:typeof MediaRecorder,offscreen:typeof OffscreenCanvas,loc:"filter"in CanvasRenderingContext2D.prototype,popover:!!HTMLElement.prototype.showPopover,chup:typeof ImageCapture}));
  await buoc("trang chủ khi mở app",()=>{if(E("home").hidden||GD.x.stream)throw new Error("không ở trang chủ");return document.querySelectorAll(".hg button").length+" chức năng"});
  await buoc("vị trí, địa chỉ",async()=>{await C(()=>GD.luc().gps,"vị trí",30000);await C(()=>GD.luc().dc,"địa chỉ",20000).catch(()=>{});const l=GD.luc();return l.gps.lat.toFixed(4)+", "+l.gps.lon.toFixed(4)+" | "+(l.dc||"KHÔNG CÓ ĐỊA CHỈ")+" | "+l.z});
  await buoc("giờ chuẩn",async()=>{const g=await C(async()=>{const g=await NAT.gio();return g.tin>0&&g},"giờ mạng",25000);return"lệch "+Math.round(g.tin-g.he)+" ms"});
  await anh("1-trangchu");
  await buoc("mở màn hình chụp",async()=>{E("hShot").click();await C(()=>GD.x.stream&&GD.x.V.videoWidth,"camera");await D(800);return GD.x.V.videoWidth+"x"+GD.x.V.videoHeight});
  await anh("2-chup");
  await buoc("chụp, lưu vào Ảnh, mã xác thực",async()=>{const p=await chup(),k=await kiem(p.uri);if(k[1]!=="vua"||!p.ky)throw new Error(k.join());return p.name+" "+k.join(" ")});
  await buoc("bộ lọc màu",async()=>{camVe();E("veNha").click();await D(1500);E("hShot").click();await C(()=>GD.x.stream&&GD.x.V.videoWidth,"camera");await D(1000);const ra=[];for(let i=1;i<5;i++){GD.st.filt=i;const p=await chup(),m=await createImageBitmap(p.blob),e=document.createElement("canvas");e.width=e.height=1;const y=e.getContext("2d");y.drawImage(m,m.width*.45,m.height*.45,20,20,0,0,1,1);ra.push([...y.getImageData(0,0,1,1).data].slice(0,3).join("/"))}GD.st.filt=0;if(new Set(ra).size<4)throw new Error(ra.join());return ra.join(" ")});
  await buoc("báo cáo PDF lưu vào Tệp",async()=>{X();E("album").click();E("rep").click();E("rAll").click();E("rGo").click();await C(()=>E("dPdf").open,"pdf",60000);E("pSave").click();await C(()=>E("toast").textContent===GD.tr("savedF"),"lưu tệp");return E("pdfT").textContent});
  await anh("3-baocao");X();
  await buoc("quét và đọc chữ",async()=>{const v=document.createElement("canvas");v.width=1200;v.height=1600;const y=v.getContext("2d");y.fillStyle="#fff";y.fillRect(0,0,1200,1600);y.fillStyle="#111";y.font='600 54px "Be Vietnam Pro"';["Biên bản kiểm tra","Địa điểm: Quảng Ninh"].forEach((t,i)=>y.fillText(t,100,300+i*140));const f=new File([await new Promise(r=>v.toBlob(r,"image/jpeg",.9))],"m.jpg",{type:"image/jpeg"}),t=new DataTransfer;t.items.add(f);E("toolsB").click();const k=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=()=>{};document.querySelectorAll(".tl button")[2].click();E("fShot").files=t.files;E("fShot").dispatchEvent(new Event("change"));await C(()=>E("dCrop").open,"cắt",40000);await D(1500);E("cOk").click();await C(()=>E("dOcr").open,"ocr",90000);HTMLInputElement.prototype.click=k;E("oL").value="vi";E("oGo").click();const s=await C(()=>E("ot").value,"đọc chữ",150000);if(!/kiểm tra/i.test(s))throw new Error(s);return s.replace(/\n+/g," / ")});
  X();
  await buoc("quét bằng camera",async()=>{E("veNha").click();await D(500);document.querySelector("[data-h=doc]").click();await C(()=>E("dCam").open&&!E("cS").disabled,"camera quét");return"mở được"});await anh("4-quet");X();await D(800);
  for(const mic of[false,true])await buoc("quay video "+(mic?"có":"không")+" tiếng",async()=>{X();GD.st.oMic=mic;E("hVid").click();await C(()=>GD.x.stream&&GD.x.V.videoWidth,"camera");await D(800);const n=GD.mem().length;E("shot").click();await C(()=>E("app").classList.contains("quay"),"bắt đầu quay",30000);await D(5000);if(mic)await anh("5-quay");E("shot").click();await C(()=>GD.mem().length>n,"lưu video",60000);const p=GD.mem()[0],k=await kiem(p.uri),v=document.createElement("video");v.muted=true;v.playsInline=true;v.src=await NAT.nguon(p.uri);await C(()=>v.videoWidth,"đọc video");E("veNha").click();if(k[1]!=="vua")throw new Error(k.join());return[v.videoWidth+"x"+v.videoHeight,v.duration.toFixed(1)+" giây",...k].join(" ")});
  await buoc("xem lại video trong app",async()=>{X();E("album").click();E("grid").querySelector("button").click();const v=E("vv");await C(()=>v.videoWidth,"mở video");v.muted=true;await v.play();await D(1500);v.pause();if(v.currentTime<.3)throw new Error("không chạy");return v.currentTime.toFixed(1)});
  await anh("6-video");X();
  await buoc("bảng chia sẻ",async()=>{const p=GD.mem()[0];await NAT.shareN([p]);return"đã mở"});await anh("7-chiase");
  await buoc("bộ nén H.264",async()=>{const r=[];for(const q of["avc1.640028","avc1.4d0028","avc1.42e028","avc1.42001f"])for(const[w,h]of[[320,240],[720,960]])r.push(await nen(q,w,h));r.push(await ghiMR());return r.join(" | ")});
  await buoc("đứng yên vẫn có vị trí",async()=>{let mat=0;for(let i=0;i<50;i++){if(!GD.luc().gps)mat++;await D(3000)}if(mat>8)throw new Error("mất vị trí "+mat+"/50 lần");return"mất "+mat+"/50 lần trong 150 giây"});
  await buoc("đồng hồ chạy đều",async()=>{const a=await NAT.gio(),p=performance.now();await D(20000);const b=await NAT.gio(),q=performance.now();return"20 giây: chuẩn "+Math.round(b.tin-a.tin)+", máy "+Math.round(b.he-a.he)+", trang "+Math.round(q-p)+" ms; lệch "+Math.round(b.tin-b.he)});
  await ghi("XONG");
});
})();
