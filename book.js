(() => {
"use strict";
const books=[
["GEN","ஆதியாகமம்",50,"old"],["EXO","யாத்திராகமம்",40,"old"],["LEV","லேவியராகமம்",27,"old"],["NUM","எண்ணாகமம்",36,"old"],["DEU","உபாகமம்",34,"old"],["JOS","யோசுவா",24,"old"],["JDG","நியாயாதிபதிகள்",21,"old"],["RUT","ரூத்",4,"old"],["1SA","1 சாமுவேல்",31,"old"],["2SA","2 சாமுவேல்",24,"old"],["1KI","1 இராஜாக்கள்",22,"old"],["2KI","2 இராஜாக்கள்",25,"old"],["1CH","1 நாளாகமம்",29,"old"],["2CH","2 நாளாகமம்",36,"old"],["EZR","எஸ்றா",10,"old"],["NEH","நெகேமியா",13,"old"],["EST","எஸ்தர்",10,"old"],["JOB","யோபு",42,"old"],["PSA","சங்கீதம்",150,"old"],["PRO","நீதிமொழிகள்",31,"old"],["ECC","பிரசங்கி",12,"old"],["SNG","உன்னதப்பாட்டு",8,"old"],["ISA","ஏசாயா",66,"old"],["JER","எரேமியா",52,"old"],["LAM","புலம்பல்",5,"old"],["EZK","எசேக்கியேல்",48,"old"],["DAN","தானியேல்",12,"old"],["HOS","ஓசியா",14,"old"],["JOL","யோவேல்",3,"old"],["AMO","ஆமோஸ்",9,"old"],["OBA","ஒபதியா",1,"old"],["JON","யோனா",4,"old"],["MIC","மீகா",7,"old"],["NAM","நாகூம்",3,"old"],["HAB","ஆபகூக்",3,"old"],["ZEP","செப்பனியா",3,"old"],["HAG","ஆகாய்",2,"old"],["ZEC","சகரியா",14,"old"],["MAL","மல்கியா",4,"old"],
["MAT","மத்தேயு",28,"new"],["MRK","மாற்கு",16,"new"],["LUK","லூக்கா",24,"new"],["JHN","யோவான்",21,"new"],["ACT","அப்போஸ்தலர் நடபடிகள்",28,"new"],["ROM","ரோமர்",16,"new"],["1CO","1 கொரிந்தியர்",16,"new"],["2CO","2 கொரிந்தியர்",13,"new"],["GAL","கலாத்தியர்",6,"new"],["EPH","எபேசியர்",6,"new"],["PHP","பிலிப்பியர்",4,"new"],["COL","கொலோசெயர்",4,"new"],["1TH","1 தெசலோனிக்கேயர்",5,"new"],["2TH","2 தெசலோனிக்கேயர்",3,"new"],["1TI","1 தீமோத்தேயு",6,"new"],["2TI","2 தீமோத்தேயு",4,"new"],["TIT","தீத்து",3,"new"],["PHM","பிலேமோன்",1,"new"],["HEB","எபிரெயர்",13,"new"],["JAS","யாக்கோபு",5,"new"],["1PE","1 பேதுரு",5,"new"],["2PE","2 பேதுரு",3,"new"],["1JN","1 யோவான்",5,"new"],["2JN","2 யோவான்",1,"new"],["3JN","3 யோவான்",1,"new"],["JUD","யூதா",1,"new"],["REV","வெளிப்படுத்தின விசேஷம்",22,"new"]];
const $=id=>document.getElementById(id);
const mode=$("modeSelect"), testament=$("testamentSelect"), book=$("bookSelect"), chapter=$("chapterSelect");
const stage=$("readerStage"), empty=$("emptyState"), pages=$("flipbook"), controls=$("readerControls");
let bible=null, pageItems=[], pageIndex=0;
function status(title,detail){const s=$("status");s.replaceChildren();const a=document.createElement("strong"),b=document.createElement("span");a.textContent=title;b.textContent=detail;s.append(a,b);}
function option(select,value,label){const o=document.createElement("option");o.value=value;o.textContent=label;select.append(o);}
function fillBooks(filter){const previous=book.value;book.replaceChildren();option(book,"","புத்தகத்தைத் தேர்ந்தெடுக்கவும்");books.filter(b=>filter==="all"||b[3]===filter).forEach(b=>option(book,b[0],b[1]));if([...book.options].some(o=>o.value===previous))book.value=previous;}
function fillChapters(b){chapter.replaceChildren();option(chapter,"","அதிகாரத்தைத் தேர்ந்தெடுக்கவும்");for(let i=1;i<=b[2];i++)option(chapter,String(i),"அதிகாரம் "+i);}
function dataFor(id){return bible&&bible.books?bible.books[id]:null;}
function showEmpty(){pages.replaceChildren();pages.classList.remove("ready");empty.hidden=false;controls.hidden=true;$("turnHint").hidden=true;}
function clearPages(){pages.replaceChildren();pages.classList.remove("ready");controls.hidden=true;$("turnHint").hidden=true;}
function updatePager(){ $("currentPage").textContent=pageIndex+1;$("totalPages").textContent=pageItems.length;$("prevPage").disabled=pageIndex<=0;$("nextPage").disabled=pageIndex>=pageItems.length-1;}
function drawPage(){
 pages.replaceChildren();const item=pageItems[pageIndex];if(!item)return;
 const article=document.createElement("article");article.className="page bible-page";const h=document.createElement("h2");h.textContent=item.title;article.append(h);
 item.verses.forEach(v=>{const p=document.createElement("p");p.className="bible-verse";const n=document.createElement("sup");n.textContent=v.verse??v.number??"";p.append(n,document.createTextNode(" "+(v.text??String(v))));article.append(p);});
 const foot=document.createElement("small");foot.className="page-foot";foot.textContent="Still With Jesus · "+(pageIndex+1);article.append(foot);pages.append(article);pages.classList.add("ready");empty.hidden=true;controls.hidden=false;$("turnHint").hidden=false;updatePager();
}
function paginate(sections,title){pageItems=[];sections.forEach(section=>{const verses=section.verses;for(let i=0;i<verses.length;i+=16){pageItems.push({title:title+(sections.length>1?" · அதிகாரம் "+section.chapter:""),verses:verses.slice(i,i+16)});}});pageIndex=0;if(!pageItems.length)throw Error("இந்தப் பகுதியில் வசனங்கள் இல்லை.");drawPage();}
function openSelection(){
 if(!bible){status("வேதாகமத் தரவு ஏற்றப்படுகிறது…","தரவு ஏற்றப்பட்டதும் புத்தகம் தானாகத் திறக்கும்.");return;}
 const meta=books.find(x=>x[0]===book.value);if(!meta){showEmpty();status("புத்தகத்தைத் தேர்ந்தெடுக்கவும்","புத்தகப் பட்டியலில் இருந்து ஒன்றைத் தேர்ந்தெடுக்கவும்.");return;}
 const data=dataFor(meta[0]);if(!data||!Array.isArray(data.chapters))throw Error(meta[1]+" புத்தகத் தரவு கிடைக்கவில்லை.");
 const m=mode.value;
 if(m==="chapter"){const n=Number(chapter.value);if(!n){showEmpty();status("அதிகாரத்தைத் தேர்ந்தெடுக்கவும்",meta[1]+" புத்தகத்திற்கான அதிகாரத்தைத் தேர்ந்தெடுக்கவும்.");return;}const verses=data.chapters[n-1];if(!Array.isArray(verses)||!verses.length)throw Error(meta[1]+" "+n+" அதிகாரத்தில் வசனங்கள் இல்லை.");paginate([{chapter:n,verses}],meta[1]+" · அதிகாரம் "+n);status(meta[1]+" · அதிகாரம் "+n,verses.length+" வசனங்கள்");}
 else {const sections=data.chapters.map((verses,i)=>({chapter:i+1,verses})).filter(x=>Array.isArray(x.verses)&&x.verses.length);if(!sections.length)throw Error(meta[1]+" புத்தகத்தில் வாசிக்க வசனங்கள் இல்லை.");paginate(sections,meta[1]);const count=sections.reduce((n,x)=>n+x.verses.length,0);status(meta[1],sections.length+" அதிகாரங்கள் · "+count.toLocaleString("ta-IN")+" வசனங்கள்");}
}
function safeOpen(){try{openSelection();}catch(e){showEmpty();status("புத்தகத்தைத் திறக்க முடியவில்லை",e.message);}}
mode.addEventListener("change",()=>{const m=mode.value; $("chapterField").hidden=m!=="chapter";chapter.disabled=m!=="chapter"||!book.value;safeOpen();});
testament.addEventListener("change",()=>{fillBooks(testament.value);chapter.replaceChildren();option(chapter,"","அதிகாரத்தைத் தேர்ந்தெடுக்கவும்");chapter.disabled=mode.value!=="chapter";safeOpen();});
book.addEventListener("change",()=>{const b=books.find(x=>x[0]===book.value);chapter.replaceChildren();option(chapter,"","அதிகாரத்தைத் தேர்ந்தெடுக்கவும்");if(b)fillChapters(b);chapter.disabled=mode.value!=="chapter"||!b;safeOpen();});
chapter.addEventListener("change",safeOpen);
$("prevPage").addEventListener("click",()=>{if(pageIndex>0){pageIndex--;drawPage();}});
$("nextPage").addEventListener("click",()=>{if(pageIndex<pageItems.length-1){pageIndex++;drawPage();}});
$("searchInput").addEventListener("keydown",e=>{if(e.key!=="Enter")return;const q=e.target.value.trim().toLocaleLowerCase();if(!q||!bible)return;for(const b of books){const d=dataFor(b[0]);if(!d)continue;for(let i=0;i<d.chapters.length;i++){const verses=d.chapters[i]||[];const found=verses.find(v=>String(v.text??v).toLocaleLowerCase().includes(q)||String(v.verse??v.number??"")===q);if(found){mode.value="chapter";testament.value=b[3];fillBooks(b[3]);book.value=b[0];fillChapters(b);chapter.value=String(i+1);$("chapterField").hidden=false;chapter.disabled=false;safeOpen();return;}}}status("வசனம் கிடைக்கவில்லை","வேறு சொல் அல்லது வசன எண்ணை முயற்சிக்கவும்.");});
window.addEventListener("keydown",e=>{if(["INPUT","SELECT","TEXTAREA"].includes(document.activeElement?.tagName))return;if(e.key==="ArrowRight")$("nextPage").click();if(e.key==="ArrowLeft")$("prevPage").click();});
fillBooks("all");mode.disabled=false;mode.value="book";testament.disabled=false;book.disabled=false;chapter.disabled=true;$("chapterField").hidden=true;$("searchInput").disabled=false;showEmpty();status("வேதாகமத் தரவு ஏற்றப்படுகிறது…","66 புத்தகங்களின் தமிழ் உரை ஏற்றப்படுகிறது. புத்தகத்தை இப்போதே தேர்ந்தெடுக்கலாம்.");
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
  bible=data;status("வேதாகமம் தயாராக உள்ளது","66 புத்தகங்களும் ஏற்றப்பட்டன. புத்தகத்தைத் தேர்ந்தெடுக்கவும்.");if(book.value)safeOpen();
 }catch(e){
  status("வேதாகமத் தரவை ஏற்ற முடியவில்லை",e.message+" · இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.");
  const retry=document.createElement("button");retry.type="button";retry.textContent="மீண்டும் ஏற்று";retry.className="control-button primary";retry.addEventListener("click",loadBible);$("status").append(retry);
 }
}
loadBible();
})();