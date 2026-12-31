(() => {
"use strict";
const books=[
["GEN","ஆதியாகமம்",50,"old"],["EXO","யாத்திராகமம்",40,"old"],["LEV","லேவியராகமம்",27,"old"],["NUM","எண்ணாகமம்",36,"old"],["DEU","உபாகமம்",34,"old"],["JOS","யோசுவா",24,"old"],["JDG","நியாயாதிபதிகள்",21,"old"],["RUT","ரூத்",4,"old"],["1SA","1 சாமுவேல்",31,"old"],["2SA","2 சாமுவேல்",24,"old"],["1KI","1 இராஜாக்கள்",22,"old"],["2KI","2 இராஜாக்கள்",25,"old"],["1CH","1 நாளாகமம்",29,"old"],["2CH","2 நாளாகமம்",36,"old"],["EZR","எஸ்றா",10,"old"],["NEH","நெகேமியா",13,"old"],["EST","எஸ்தர்",10,"old"],["JOB","யோபு",42,"old"],["PSA","சங்கீதம்",150,"old"],["PRO","நீதிமொழிகள்",31,"old"],["ECC","பிரசங்கி",12,"old"],["SNG","உன்னதப்பாட்டு",8,"old"],["ISA","ஏசாயா",66,"old"],["JER","எரேமியா",52,"old"],["LAM","புலம்பல்",5,"old"],["EZK","எசேக்கியேல்",48,"old"],["DAN","தானியேல்",12,"old"],["HOS","ஓசியா",14,"old"],["JOL","யோவேல்",3,"old"],["AMO","ஆமோஸ்",9,"old"],["OBA","ஒபதியா",1,"old"],["JON","யோனா",4,"old"],["MIC","மீகா",7,"old"],["NAM","நாகூம்",3,"old"],["HAB","ஆபகூக்",3,"old"],["ZEP","செப்பனியா",3,"old"],["HAG","ஆகாய்",2,"old"],["ZEC","சகரியா",14,"old"],["MAL","மல்கியா",4,"old"],
["MAT","மத்தேயு",28,"new"],["MRK","மாற்கு",16,"new"],["LUK","லூக்கா",24,"new"],["JHN","யோவான்",21,"new"],["ACT","அப்போஸ்தலர் நடபடிகள்",28,"new"],["ROM","ரோமர்",16,"new"],["1CO","1 கொரிந்தியர்",16,"new"],["2CO","2 கொரிந்தியர்",13,"new"],["GAL","கலாத்தியர்",6,"new"],["EPH","எபேசியர்",6,"new"],["PHP","பிலிப்பியர்",4,"new"],["COL","கொலோசெயர்",4,"new"],["1TH","1 தெசலோனிக்கேயர்",5,"new"],["2TH","2 தெசலோனிக்கேயர்",3,"new"],["1TI","1 தீமோத்தேயு",6,"new"],["2TI","2 தீமோத்தேயு",4,"new"],["TIT","தீத்து",3,"new"],["PHM","பிலேமோன்",1,"new"],["HEB","எபிரெயர்",13,"new"],["JAS","யாக்கோபு",5,"new"],["1PE","1 பேதுரு",5,"new"],["2PE","2 பேதுரு",3,"new"],["1JN","1 யோவான்",5,"new"],["2JN","2 யோவான்",1,"new"],["3JN","3 யோவான்",1,"new"],["JUD","யூதா",1,"new"],["REV","வெளிப்படுத்தின விசேஷம்",22,"new"]];
const $=id=>document.getElementById(id);
const stage=$("readerStage"),empty=$("emptyState"),pages=$("flipbook"),controls=$("readerControls");
let bible=null,pageItems=[],pageIndex=0,selectedTestament="old",selectedBook=null;
function status(title,detail){const s=$("status");s.replaceChildren();const a=document.createElement("strong"),b=document.createElement("span");a.textContent=title;b.textContent=detail;s.append(a,b);}
function dataFor(id){return bible&&bible.books?bible.books[id]:null;}
function showTestaments(){$("testamentPicker").hidden=false;$("bookBrowser").hidden=true;$("readingView").hidden=true;selectedBook=null;}
function showBooks(kind){
 selectedTestament=kind;$("testamentPicker").hidden=true;$("bookBrowser").hidden=false;$("readingView").hidden=true;
 const isOld=kind==="old";$("testamentLabel").textContent=isOld?"OLD TESTAMENT · 39 BOOKS":"NEW TESTAMENT · 27 BOOKS";
 $("bookListTitle").textContent=isOld?"பழைய ஏற்பாட்டுப் புத்தகங்கள்":"புதிய ஏற்பாட்டுப் புத்தகங்கள்";
 const grid=$("bookGrid");grid.replaceChildren();
 books.filter(b=>b[3]===kind).forEach((b,i)=>{
  const card=document.createElement("button");card.type="button";card.className="book-tile";
  const number=document.createElement("span");number.className="book-number";number.textContent=String(i+1).padStart(2,"0");
  const name=document.createElement("strong");name.textContent=b[1];
  const meta=document.createElement("small");meta.textContent=b[2]+" அதிகாரங்கள்";
  const arrow=document.createElement("span");arrow.className="book-arrow";arrow.textContent="↗";
  card.append(number,name,meta,arrow);card.addEventListener("click",()=>openBook(b));grid.append(card);
 });
}
function clearPages(){pages.replaceChildren();pages.classList.remove("ready");controls.hidden=true;$("turnHint").hidden=true;}
function updatePager(){$("currentPage").textContent=pageIndex+1;$("totalPages").textContent=pageItems.length;$("prevPage").disabled=pageIndex<=0;$("nextPage").disabled=pageIndex>=pageItems.length-1;}
function drawPage(){
 pages.replaceChildren();const item=pageItems[pageIndex];if(!item)return;
 const article=document.createElement("article");article.className="page bible-page";
 if(item.cover){
  article.classList.add("book-cover-page");
  const ornament=document.createElement("div");ornament.className="cover-ornament";ornament.textContent="✝";
  const eyebrow=document.createElement("small");eyebrow.textContent="TAMIL EASY READING BIBLE";
  const h=document.createElement("h2");h.textContent=item.title;
  const sub=document.createElement("p");sub.textContent=item.subtitle;
  const line=document.createElement("span");line.className="cover-rule";
  article.append(ornament,eyebrow,h,line,sub);
 }else{
  const h=document.createElement("h2");h.textContent=item.title;article.append(h);
  item.verses.forEach(v=>{const p=document.createElement("p");p.className="bible-verse";const n=document.createElement("sup");n.textContent=v.verse??v.number??"";p.append(n,document.createTextNode(" "+(v.text??String(v))));article.append(p);});
  const foot=document.createElement("small");foot.className="page-foot";foot.textContent="STILL WITH JESUS · "+(pageIndex+1);article.append(foot);
 }
 pages.append(article);pages.classList.add("ready");empty.hidden=true;controls.hidden=false;$("turnHint").hidden=false;updatePager();
}
function paginateBook(meta,data){
 pageItems=[{cover:true,title:meta[1],subtitle:"பரிசுத்த வேதாகமம் · "+data.chapters.length+" அதிகாரங்கள்"}];
 data.chapters.forEach((verses,i)=>{
  if(!Array.isArray(verses)||!verses.length)return;
  for(let n=0;n<verses.length;n+=15)pageItems.push({title:meta[1]+" · அதிகாரம் "+(i+1),verses:verses.slice(n,n+15)});
 });
 if(pageItems.length===1)throw Error(meta[1]+" புத்தகத்தில் வாசிக்க வசனங்கள் இல்லை.");
 pageIndex=0;drawPage();
}
function openBook(meta){
 selectedBook=meta;$("bookBrowser").hidden=true;$("readingView").hidden=false;
 $("readingTestament").textContent=meta[3]==="old"?"பழைய ஏற்பாடு":"புதிய ஏற்பாடு";
 clearPages();empty.hidden=false;
 if(!bible){status("வேதாகமத் தரவு ஏற்றப்படுகிறது…","தரவு தயாரானதும் "+meta[1]+" தானாகத் திறக்கும்.");return;}
 try{
  const data=dataFor(meta[0]);if(!data||!Array.isArray(data.chapters))throw Error(meta[1]+" புத்தகத் தரவு கிடைக்கவில்லை.");
  paginateBook(meta,data);
  const count=data.chapters.reduce((n,x)=>n+(Array.isArray(x)?x.length:0),0);
  status(meta[1],data.chapters.length+" அதிகாரங்கள் · "+count.toLocaleString("ta-IN")+" வசனங்கள்");
 }catch(e){clearPages();status("புத்தகத்தைத் திறக்க முடியவில்லை",e.message);}
}
document.querySelectorAll("[data-testament]").forEach(button=>button.addEventListener("click",()=>showBooks(button.dataset.testament)));
$("backToTestaments").addEventListener("click",showTestaments);
$("backToBooks").addEventListener("click",()=>showBooks(selectedTestament));
$("prevPage").addEventListener("click",()=>{if(pageIndex>0){pageIndex--;drawPage();}});
$("nextPage").addEventListener("click",()=>{if(pageIndex<pageItems.length-1){pageIndex++;drawPage();}});
window.addEventListener("keydown",e=>{if($("readingView").hidden||["INPUT","SELECT","TEXTAREA"].includes(document.activeElement?.tagName))return;if(e.key==="ArrowRight")$("nextPage").click();if(e.key==="ArrowLeft")$("prevPage").click();});
showTestaments();
async function loadBible(){
 status("வேதாகமம் ஏற்றப்படுகிறது…","முதல் முறை மட்டும் உரை பதிவிறக்கப்படுகிறது. அடுத்த முறை browser cache-லிருந்து வேகமாகத் திறக்கும்.");
 try{
  const response=await fetch("./data/tam2008.json",{cache:"default",priority:"high"});
  if(!response.ok)throw Error("HTTP "+response.status+" — data/tam2008.json");
  let data;
  if(response.body&&response.body.getReader){
   const reader=response.body.getReader(),chunks=[];let loaded=0;const total=Number(response.headers.get("content-length"))||0;
   while(true){const part=await reader.read();if(part.done)break;chunks.push(part.value);loaded+=part.value.length;if(total)status("வேதாகமம் ஏற்றப்படுகிறது…",Math.round(loaded/total*100)+"% · பதிவிறக்கம்");}
   const size=chunks.reduce((n,c)=>n+c.length,0),bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
   data=JSON.parse(new TextDecoder("utf-8").decode(bytes));
  }else data=await response.json();
  if(!data.books||Object.keys(data.books).length!==66)throw Error("66 புத்தகங்கள் முழுமையாக இல்லை.");
  bible=data;status("வேதாகமம் தயாராக உள்ளது","66 புத்தகங்களும் ஏற்றப்பட்டன. புத்தகத்தைத் தேர்ந்தெடுக்கவும்.");if(selectedBook)openBook(selectedBook);
 }catch(e){
  status("வேதாகமத் தரவை ஏற்ற முடியவில்லை",e.message+" · இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.");
  const retry=document.createElement("button");retry.type="button";retry.textContent="மீண்டும் ஏற்று";retry.className="control-button primary";retry.addEventListener("click",loadBible);$("status").append(retry);
 }
}
loadBible();
})();