/* Cầu nối với phần Android và iPhone. Trên trình duyệt thường thì window.NAT là null và app chạy như trang web. */
{
const C=window.Capacitor,on=!!C?.isNativePlatform?.(),call=(m,a={})=>C.nativePromise("GhiDau",m,a);
const ios=on&&C.getPlatform?.()==="ios";let n=0;
/* Gửi tệp sang Android từng phần, gối đầu 3 phần để không chờ từng lượt mà vẫn không tràn bộ nhớ.
   Mỗi phần chia hết cho 3 byte để ghép đúng. Phần Android ghi lần lượt theo thứ tự nhận */
async function send(blob){const id=`f${Date.now()}_${n++}`,S=786432,ds=[];let loi=null;for(let o=0;o<blob.size||!o;o+=S){const u=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob.slice(o,o+S))});if(loi)break;ds.push(call("write",{id,data:u.slice(u.indexOf(",")+1)}).catch(e=>{loi=e}));if(ds.length>2)await ds.shift()}await Promise.all(ds);if(loi)throw loi;return id}
window.NAT=on?{
  ios,
  info:window.APK_INFO||{build:0,channel:"apk"},
  save:async(b,name,folder,replace)=>(await call("save",{id:await send(b),name,mime:b.type||"application/octet-stream",folder,replace:replace||""})).uri,
  share:async(b,name)=>call("share",{id:await send(b),name,mime:b.type||"application/octet-stream"}),
  print:async(b,name)=>call("print",{id:await send(b),name}),
  geocode:async(lat,lon,lang)=>(await call("geocode",{lat,lon,lang})).text||""
  ,shareN:async ps=>{const ds=[];for(const p of ps)ds.push(p.v?{uri:p.uri,name:p.name}:{id:await send(p.blob),name:p.name});return call("shareN",{ds:JSON.stringify(ds)})},
  /* Video: ghi từng khúc vào đúng chỗ trong tệp tạm, băm, rồi đưa vào thư viện */
  ghi:async(id,u,pos)=>call("write",{id,pos,data:await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(",")+1));r.onerror=no;r.readAsDataURL(new Blob([u]))})}),
  bam:id=>call("bam",{id}),gui1:b=>send(b),luu1:async(id,name,mime,folder)=>(await call("save",{id,name,mime,folder,replace:""})).uri,/* iPhone không cho trang web đọc thẳng thư viện: nhờ phần máy chép ra tệp tạm trước */
  nguon:u=>ios?call("mo",{uri:u}).then(r=>C.convertFileSrc(r.duong)):C.convertFileSrc(u),sang:on=>call("sang",{on}),am:a=>call("am",a),
  ky:du=>call("ky",{du}),gio:()=>call("gio"),batVT:hoi=>call("batVT",{hoi:!!hoi}),
  loi:()=>call("loi")
}:null;

/* Báo lỗi: ghi trong máy, chỉ gửi khi người dùng đồng ý. Không kèm ảnh, vị trí, địa chỉ, tên, ghi chú hay tên tệp. */
if(on){
  const URL_LOG="https://script.google.com/macros/s/AKfycbxE-2qDVas6eu8iHTlyFi0ml-pt7n71eAmn0CQh4GcvZh9jgRSWpcyicfT5fb5f5EBoyg/exec",KHO="ghidau.loi",DY="ghidau.baoloi";
  const doc=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ghi=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  let may={may:"",os:""};
  /* Bỏ mọi chữ người dùng tự nhập, địa chỉ mạng, email, tọa độ, dãy số dài */
  const sach=s=>{s=String(s||"");const st=doc("ghidau.v1",{});for(const k of["place","job","by","note","rTitle","rBy","rSum","folder","fnP"])if(typeof st[k]==="string"&&st[k].length>2)s=s.split(st[k]).join("<nhap>");for(const p of st.places||[])if(p?.length>2)s=s.split(p).join("<nhap>");
    return s.replace(/(?:https?|capacitor|blob|content|file):[^\s)]*?([\w.-]+\.js)/g,"$1").replace(/\b(?:https?|blob|data|content|file):[^\s)]+/g,"<url>").replace(/\/(?:data|storage|sdcard)\/\S+/g,"<path>").replace(/\S+@\S+\.\S+/g,"<email>").replace(/-?\d+\.\d{3,}/g,"<so>").replace(/\d{6,}/g,"<so>").slice(0,5000)};
  const BO=["NotAllowedError","AbortError","NotFoundError","NotReadableError","QuotaExceededError"];
  const luu=async(type,where,detail)=>{if(doc(DY,"")==="khong")return;where=sach(where).slice(0,120);const goc=detail.split("\n").filter(l=>/\.js|vn\.ghidau|^\s*at /.test(l)).slice(0,3).join("|").replace(/:\d+/g,"");
    const h=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode([type,where,goc||detail.slice(0,120)].join("|")))),ma=[...h.slice(0,6)].map(x=>x.toString(16).padStart(2,"0")).join("");
    const a=doc(KHO,[]).filter(x=>Date.now()-x.t<12096e5);if(a.length>=20||a.some(x=>x.fingerprint===ma))return;a.push({t:Date.now(),type,where,fingerprint:ma,detail});ghi(KHO,a)};
  const N=window.NAT;N.dongY=v=>{if(v===undefined)return doc(DY,"");ghi(DY,v?"co":"khong");if(!v)ghi(KHO,[]);else N.gui()};N.coLoi=()=>doc(KHO,[]).length;
  N.bao=(type,where,e)=>{if(!(e instanceof Error)||BO.includes(e.name)||/Chưa được cấp quyền/.test(e.message))return;luu(type,where,sach(`${e.name}: ${e.message}\n${(e.stack||"").split("\n").filter(l=>/^\s*at |@/.test(l)).slice(0,20).join("\n")}`)).catch(()=>{})};
  let dang=false;N.gui=async()=>{if(dang||doc(DY,"")!=="co"||!navigator.onLine)return;dang=true;try{for(const x of doc(KHO,[])){const r=await fetch(URL_LOG,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({app:"ghidau",version:`1.0.${N.info.build}`,os:`${may.os}, WebView ${(navigator.userAgent.match(/(?:Chrome|AppleWebKit)\/(\d+)/)||[])[1]||"?"}`,device:may.may,type:x.type,where:x.where,fingerprint:x.fingerprint,detail:x.detail})});
      /* Chỉ xóa khi máy chủ đã nhận thật */
      if(!r.ok||(await r.text()).trim()!=="ok")break;ghi(KHO,doc(KHO,[]).filter(y=>y.t!==x.t))}}catch{}dang=false};
  addEventListener("error",e=>N.bao("crash","js",e.error));addEventListener("unhandledrejection",e=>N.bao("crash","promise",e.reason));
  /* Lỗi làm app văng lần trước, do phần Android ghi lại */
  N.khoiDong=async()=>{const r=await N.loi();may=r;for(const x of JSON.parse(r.ds||"[]"))await luu("crash",x.where,sach(x.detail));N.gui()};
}
}
