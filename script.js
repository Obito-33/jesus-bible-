const $ = id => document.getElementById(id);

// Daily verse remains the only on-page feature from the previous website.
const dailyVerses = [
  ["The Lord is my shepherd; I shall not want.", "Psalm 23:1 · KJV"],
  ["I can do all things through Christ which strengtheneth me.", "Philippians 4:13 · KJV"],
  ["Be still, and know that I am God.", "Psalm 46:10 · KJV"],
  ["With God all things are possible.", "Matthew 19:26 · KJV"],
  ["The Lord is my light and my salvation; whom shall I fear?", "Psalm 27:1 · KJV"]
];

const today = new Date();
let dailyIndex = Math.floor(
  (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000)
) % dailyVerses.length;

function showDailyVerse() {
  $("dailyVerse").textContent = dailyVerses[dailyIndex][0];
  $("dailyReference").textContent = dailyVerses[dailyIndex][1];
}

$("newVerse").addEventListener("click", () => {
  dailyIndex = (dailyIndex + 1) % dailyVerses.length;
  showDailyVerse();
});

$("year").textContent = new Date().getFullYear();
showDailyVerse();
