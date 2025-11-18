
const STATE_KEY = "ll_reflection_app_state_v1";

const defaultState = {
  index: 0,
  shuffled: false,
  theme: "black",
};

function saveState(s) { localStorage.setItem(STATE_KEY, JSON.stringify(s)); }
function loadState() {
  try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {...defaultState}; }
  catch { return {...defaultState}; }
}

async function loadDeck() {
  const res = await fetch("data.json");
  const data = await res.json();
  return data;
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i=a.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setTheme(theme) {
  document.documentElement.classList.toggle('navy', theme === 'navy');
}

function toast(msg) {
  const t = document.querySelector('.toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 1500);
}

document.addEventListener("DOMContentLoaded", async () => {
  const state = loadState();
  setTheme(state.theme);
  const data = await loadDeck();
  let cards = data.cards.slice();
  if (state.shuffled) cards = shuffleArray(cards);

  document.querySelector(".brand").textContent = data.brand;
  document.querySelector(".edition").textContent = data.edition;
  document.querySelector(".tagline").textContent = data.tagline;

  const cardTitle = document.getElementById("card-title");
  const cardText  = document.getElementById("card-text");
  const progress  = document.querySelector(".progress");
  const prevBtn   = document.getElementById("prev");
  const nextBtn   = document.getElementById("next");
  const shuffleBtn= document.getElementById("shuffle");
  const themeBtn  = document.getElementById("theme");
  const restartBtn= document.getElementById("restart");
  const shareBtn  = document.getElementById("share");

  function renderProgress(idx) {
    progress.innerHTML = "";
    const total = cards.length;
    const maxDots = Math.min(total, 10);
    const step = Math.ceil(total / maxDots);
    for (let i=0;i<total;i+=step) {
      const d = document.createElement('div');
      d.className = "dot" + (idx>=i && idx<i+step ? " active": "");
      progress.appendChild(d);
    }
  }

  function show(idx) {
    const total = cards.length;
    if (idx < 0) idx = total-1;
    if (idx >= total) idx = 0;
    state.index = idx;
    const c = cards[idx];
    cardTitle.textContent = `${idx+1}. ${c.title}`;
    cardText.textContent = c.text;
    renderProgress(idx);
    saveState(state);
  }

  prevBtn.addEventListener("click", () => { show(state.index-1); });
  nextBtn.addEventListener("click", () => { show(state.index+1); });
  restartBtn.addEventListener("click", () => { state.index=0; show(0); toast("Back to the first card"); });

  shuffleBtn.addEventListener("click", () => {
    state.shuffled = !state.shuffled;
    cards = state.shuffled ? shuffleArray(cards) : data.cards.slice();
    state.index = 0;
    saveState(state);
    show(0);
    toast(state.shuffled ? "Shuffled deck" : "Ordered deck");
  });

  themeBtn.addEventListener("click", () => {
    state.theme = state.theme === "black" ? "navy" : "black";
    setTheme(state.theme);
    saveState(state);
    toast(state.theme === "black" ? "Theme: Black · Gold" : "Theme: Navy · Gold");
  });

  shareBtn.addEventListener("click", async () => {
    const c = cards[state.index];
    const txt = `Layover Legends — ${c.title}
${c.text}`;
    if (navigator.share) {
      try { await navigator.share({title: "Layover Legends", text: txt}); }
      catch(e) {}
    } else {
      navigator.clipboard.writeText(txt);
      toast("Copied to clipboard");
    }
  });

  document.addEventListener("keydown", (e)=>{
    if (e.key === "ArrowLeft")  prevBtn.click();
    if (e.key === "ArrowRight") nextBtn.click();
  });

  let startX = null;
  const cardEl = document.querySelector(".card");
  cardEl.addEventListener("touchstart", (e)=>{ startX = e.changedTouches[0].clientX; }, {passive:true});
  cardEl.addEventListener("touchend", (e)=>{
    if (startX == null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      if (dx < 0) nextBtn.click(); else prevBtn.click();
    }
    startX = null;
  }, {passive:true});

  show(state.index);
});
