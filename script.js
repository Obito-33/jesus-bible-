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
function renderDailyVerse(){
  const item=dailyVerses[dailyIndex];
  const en=$("dailyVerse"),ta=$("dailyVerseTamil");
  en.hidden=language==="ta";ta.hidden=language==="en";
  en.textContent=item.en;ta.textContent=tamilVerse||"தமிழ் வசனம் ஏற்றப்படுகிறது…";
  $("dailyReference").textContent=item.ref;
  document.querySelectorAll("[data-language]").forEach(btn=>btn.classList.toggle("active",btn.dataset.language===language));
}
function loadTamilDaily(){
  fetch("data/tam2008.json").then(r=>{if(!r.ok)throw Error("Bible data unavailable");return r.json();}).then(data=>{
    const item=dailyVerses[dailyIndex],book=data.books?.[item.book],verses=book?.chapters?.[item.chapter-1]||book?.chapters?.[String(item.chapter)]||[];
    const found=verses.find(v=>Number(v.verse??v.number)===item.verse);
    tamilVerse=found?.text||"இந்த வசனத்தின் தமிழ் உரை கிடைக்கவில்லை.";
    renderDailyVerse();
  }).catch(()=>{tamilVerse="தமிழ் வசனத்தை ஏற்ற முடியவில்லை. முழு வேதாகம வாசிப்பில் பார்க்கவும்.";renderDailyVerse();});
}
document.querySelectorAll("[data-language]").forEach(btn=>btn.addEventListener("click",()=>{language=btn.dataset.language;renderDailyVerse();}));
$("newVerse").addEventListener("click",()=>{dailyIndex=(dailyIndex+1)%dailyVerses.length;tamilVerse="";renderDailyVerse();loadTamilDaily();});
$("year").textContent=new Date().getFullYear();
renderDailyVerse();loadTamilDaily();