/* Ghi Dấu: trang chủ. Mọi chức năng nằm trên một màn hình, camera chỉ bật khi người dùng chọn chụp. */
{
const {$,S,st,tr,ui,vaoCam,mem,anhN,xem,aUI}=window.GD,CC=window.CC;
/* vi, en, zh, ko, ja, th, id, es */
Object.assign(S,{
hMau:["Chụp theo mẫu","Shoot with a style","按样式拍摄","양식으로 촬영","種類を選んで撮影","ถ่ายตามรูปแบบ","Foto dengan gaya","Fotos con formato"],
hAnh:["Ảnh và báo cáo","Photos and reports","照片与报告","사진과 보고서","写真とレポート","ภาพและรายงาน","Foto dan laporan","Fotos e informes"],
hGan:["Ảnh gần đây","Recent photos","最近照片","최근 사진","最近の写真","ภาพล่าสุด","Foto terbaru","Fotos recientes"],
hAll:["Xem tất cả","See all","查看全部","모두 보기","すべて見る","ดูทั้งหมด","Lihat semua","Ver todo"]
});
const P={work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',check:'<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6 1.500 0 2.800.3 4 .9M15 18l2.500 2.500L22 16"/>',stage:'<path d="M3 5h7v14H3zM14 5h7v14h-7M12 2v20"/>',mini:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6.500 16h11"/>',hAll:'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="12" cy="12" r="2"/>',album:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',report:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',imp:'<path d="M12 4v11m-4-4 4 4 4-4M4 16v4h16v-4"/>'};
const svg=k=>`<svg class="i" viewBox="0 0 24 24">${P[k]||CC.ic[k]}</svg>`;
const mo=k=>()=>CC.start(k),Q=["doc","idc","ocr","qr"],D=["i2p","merge","order","sign","lock","comp","p2i","mark","long"];
/* nhóm: [khóa tên, lớp màu, các mục [khóa tên, việc làm, khóa mô tả]] */
const N=[["hMau","m1",["work","check","stage","mini"].map(k=>[k,()=>vaoCam(false,k)])],
  ["hAnh","m2",[["album",()=>$("album").click(),"g4d"],["report",()=>$("rep").click(),"g5d"],["imp",()=>$("imp").click()],["kiem",mo("kiem"),"kiem_","gVer"]]],
  ["gScan","m3",Q.map(k=>[k,mo(k),k+"_"])],["gPdf","m4",D.map(k=>[k,mo(k),k+"_"])]];
const nut=([k,f,,ngan],c)=>{const b=document.createElement("button");b.className=c;b.dataset.h=k;b.innerHTML=`<span class="ph">${svg(k)}</span><span data-t="${ngan||k}"></span>`;b.onclick=f;return b};
const link=(id)=>`<button class="hl" id="${id}" data-t="hAll"></button>`;
$("hN").innerHTML=N.map(([k],i)=>`<section class="k"><div class="hh"><h2 data-t="${k}"></h2></div><div class="hg" id="hg${i}"></div></section>${k==="hMau"?`<section class="k" id="hR"><div class="hh"><h2 data-t="hGan"></h2>${link("hRa")}</div><div class="hr" id="hRs"></div></section>`:""}`).join("");
N.forEach(([,c,ds],i)=>$("hg"+i).replaceChildren(...ds.slice(0,i===3?7:9).map(d=>nut(d,c))));
/* Ô cuối nhóm PDF mở danh sách đầy đủ, có mô tả từng công cụ và tài liệu gần đây */
{const b=nut(["hAll"],"m0");b.id="toolsB";$("hg3").append(b)}
$("hL").append(document.querySelector(".top h1").cloneNode(true));
$("hShot").onclick=()=>vaoCam(false);$("hVid").onclick=()=>vaoCam(true);$("hSet").onclick=()=>$("set").click();$("hRa").onclick=()=>$("album").click();
$("toolsB").addEventListener("click",CC.moDanhMuc);

/* Ảnh gần đây */
let cuR="";
const anhR=()=>{const a=mem().slice(0,8),k=a.map(p=>p.id+"|"+(p.th||p.blob).size).join();$("hR").hidden=!a.length;if(k===cuR)return;cuR=k;$("hRs").replaceChildren(...a.map(p=>{const b=document.createElement("button");b.append(anhN(p));b.onclick=()=>{const q=mem().find(x=>x.id===p.id);q&&xem(q)};return b}))};
addEventListener("ghidaualbum",anhR);anhR();

/* Tìm chức năng, không phân biệt dấu và chữ hoa */
const bo=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
const ALL=[["shot",()=>vaoCam(false),"g1d"],["hQuay",()=>vaoCam(true),"g8d"],...N.flatMap(([, ,d],i)=>d.map(x=>[x[0],x[1],x[2],x[3],i+1])),["style",()=>{vaoCam(false);$("edit").click()},"g3d"],["setT",()=>$("set").click()],["guide",()=>$("help").click()]];
P.shot='<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>';P.hQuay='<rect x="3" y="6" width="12" height="12" rx="3"/><path d="m15 11 6-4v10l-6-4z"/>';P.style='<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>';P.setT='<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.200"/><circle cx="8" cy="17" r="2.200"/>';P.guide='<circle cx="12" cy="12" r="9"/><path d="M9.200 9.300a2.900 2.900 0 1 1 4 2.700c-.8.400-1.200 1-1.200 1.900M12 17.200v.1"/>';
function tim(){const q=bo($("hQ").value.trim()).split(/\s+/).filter(Boolean),co=q.length>0;$("hB").hidden=co;$("hK").hidden=!co;$("hX").hidden=!$("hQ").value;if(!co)return;
  const diem=([k,,m,n])=>{const t=bo(tr(k)+" "+(n?tr(n):"")),d=m?bo(tr(m)):"";return q.every(w=>t.includes(w))?2:q.every(w=>(t+" "+d).includes(w))?1:0};
  const r=ALL.map(x=>[diem(x),x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);$("hKo").hidden=r.length>0;
  $("hKq").replaceChildren(...r.map(([,[k,f,m,,i]])=>{const b=document.createElement("button"),t=document.createElement("b"),s=document.createElement("small");b.className="m"+(i||1);b.innerHTML=`<span class="ph">${svg(k)}</span>`;t.textContent=tr(k);s.textContent=m?tr(m):"";b.append(t,s);b.onclick=()=>{xoa();f()};return b}))}
function xoa(){if(!$("hQ").value)return false;$("hQ").value="";$("hQ").blur();tim();return true}
$("hQ").oninput=tim;$("hX").onclick=xoa;$("hF").onsubmit=e=>{e.preventDefault();$("hQ").blur()};
window.NHA={xoa};ui();
document.querySelectorAll("svg").forEach(x=>x.setAttribute("aria-hidden","true"));document.querySelectorAll(".sw input").forEach(x=>x.setAttribute("role","switch"));
}
