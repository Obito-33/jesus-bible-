const $ = id => document.getElementById(id);
const dailyVerses = [
  {en:"The Lord is my shepherd; I shall not want.",ref:"Psalm 23:1 · KJV",book:"PSA",chapter:23,verse:1},
  {en:"I can do all things through Christ which strengtheneth me.",ref:"Philippians 4:13 · KJV",book:"PHP",chapter:4,verse:13},
  {en:"Be still, and know that I am God.",ref:"Psalm 46:10 · KJV",book:"PSA",chapter:46,verse:10},
  {en:"With God all things are possible.",ref:"Matthew 19:26 · KJV",book:"MAT",chapter:19,verse:26},
  {en:"The Lord is my light and my salvation; whom shall I fear?",ref:"Psalm 27:1 · KJV",book:"PSA",chapter:27,verse:1}
];
const today = new Date();
let dailyIndex = Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)%dailyVerses.length;
let tamilVerse = "";
let language = "both";
let bibleDataPromise;
let dailyLoadToken = 0;

function getBibleData(){
  if(!bibleDataPromise){
    bibleDataPromise = fetch(new URL("./data/tam2008.json", document.baseURI).href, {cache:"no-cache"})
      .then(response => { if(!response.ok) throw new Error("Bible data HTTP "+response.status); return response.json(); })
      .then(data => {
        if(!data || !data.books || Object.keys(data.books).length !== 66) throw new Error("TAM2008 dataset must contain all 66 books");
        return data;
      })
      .catch(error => { bibleDataPromise = null; throw error; });
  }
  return bibleDataPromise;
}
function renderDailyVerse(){
  const item=dailyVerses[dailyIndex];
  const en=$("dailyVerse"),ta=$("dailyVerseTamil");
  en.hidden=language==="ta"; ta.hidden=language==="en";
  en.textContent=item.en;
  ta.textContent=tamilVerse || "தமிழ் வசனம் ஏற்றப்படுகிறது…";
  $("dailyReference").textContent=item.ref;
  document.querySelectorAll("[data-language]").forEach(btn=>btn.classList.toggle("active",btn.dataset.language===language));
}
async function loadTamilDaily(){
  const token=++dailyLoadToken;
  const selectedIndex=dailyIndex;
  tamilVerse="";
  renderDailyVerse();
  try{
    const data=await getBibleData();
    if(token!==dailyLoadToken || selectedIndex!==dailyIndex) return;
    const item=dailyVerses[selectedIndex];
    const book=data.books[item.book];
    const chapter=book?.chapters?.[item.chapter-1] ?? book?.chapters?.[String(item.chapter)];
    const found=Array.isArray(chapter) ? chapter.find(v=>Number(v.verse ?? v.number)===item.verse) : null;
    if(!found?.text) throw new Error("Tamil verse not found: "+item.book+" "+item.chapter+":"+item.verse);
    tamilVerse=found.text;
  }catch(error){
    if(token!==dailyLoadToken || selectedIndex!==dailyIndex) return;
    console.error("Daily Tamil verse:",error);
    tamilVerse="தமிழ் வசனத்தை ஏற்ற முடியவில்லை. வேதாகம வாசிப்பில் இந்த வசனத்தைத் திறக்கவும்.";
  }
  if(token===dailyLoadToken && selectedIndex===dailyIndex) renderDailyVerse();
}
document.querySelectorAll("[data-language]").forEach(btn=>btn.addEventListener("click",()=>{language=btn.dataset.language;renderDailyVerse();}));
$("newVerse").addEventListener("click",()=>{dailyIndex=(dailyIndex+1)%dailyVerses.length;loadTamilDaily();});
$("year").textContent=new Date().getFullYear();
renderDailyVerse();
loadTamilDaily();
