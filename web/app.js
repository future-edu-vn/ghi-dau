/* Cầu nối với phần Android. Trên trình duyệt thường thì window.NAT là null và app chạy như trang web. */
{
const C=window.Capacitor,on=!!C?.isNativePlatform?.(),call=(m,a={})=>C.nativePromise("GhiDau",m,a);
let n=0;
/* Gửi tệp sang Android từng phần 768 KB để không tràn bộ nhớ */
async function send(blob){const id=`f${Date.now()}_${n++}`,S=786432;for(let o=0;o<blob.size||!o;o+=S){const u=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob.slice(o,o+S))});await call("write",{id,data:u.slice(u.indexOf(",")+1)})}return id}
window.NAT=on?{
  info:window.APK_INFO||{build:0,channel:"apk"},
  save:async(b,name,folder,replace)=>(await call("save",{id:await send(b),name,mime:b.type||"application/octet-stream",folder,replace:replace||""})).uri,
  share:async(b,name)=>call("share",{id:await send(b),name,mime:b.type||"application/octet-stream"}),
  print:async(b,name)=>call("print",{id:await send(b),name}),
  geocode:async(lat,lon,lang)=>(await call("geocode",{lat,lon,lang})).text||""
}:null;
}
