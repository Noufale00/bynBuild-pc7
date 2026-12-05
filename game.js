(() => {
  "use strict";
  const SIZE = 25, MAX_LEVEL = 8;
  const $ = (id) => document.getElementById(id);
  const translations = {
    en: {
      eyebrow:"THE SKY KINGDOM AWAITS", headline:'Awaken your<br><span>Crystal Empire</span>',
      subhead:"Merge ancient crystals. Grow your island. Rule the skies.", gold:"GOLD", energy:"ENERGY", level:"LEVEL",
      workshop:"THE WORKSHOP", mergeTitle:"Crystal Merge", stage:"STAGE",
      mergeHint:"Tap an empty tile to summon a crystal. Merge two crystals of the same level.",
      summon:"SUMMON CRYSTAL", shuffle:"SHUFFLE", welcome:"Your first crystal is waiting. Begin your empire!",
      daily:"DAILY OBJECTIVE", questTitle:"A Growing Realm", questText:"Create a level 3 crystal to earn a royal reward.",
      claim:"CLAIM +50", kingdom:"KINGDOM", upgradeTitle:"Island Upgrade",
      upgradeText:"Expand your floating kingdom and unlock its next tier.", upgrade:"UPGRADE",
      islandTier:"ISLAND TIER", howTo:"HOW TO PLAY",
      tipText:"Summon crystals, then tap one crystal and another of the same level to merge them. Higher levels reward more gold.",
      footer:"A small kingdom with infinite skies.", reset:"RESET SAVE",
      noEnergy:"Not enough energy. Wait or upgrade your island.", noSpace:"The board is full. Merge crystals to make room.",
      summoned:"A new crystal has appeared!", selected:"Crystal selected. Choose another crystal of the same level.",
      merged:"Beautiful merge! You earned gold.", mismatch:"Choose a crystal of the same level.",
      shuffled:"The board has been rearranged.", noGold:"Not enough gold.", upgraded:"Your island has grown!",
      claimed:"Royal reward collected: +50 gold.", resetConfirm:"Reset all saved progress?",
      maxLevel:"This crystal is already at maximum level.", install:"Install game"
    },
    ar: {
      eyebrow:"مملكتك في السماء تنتظرك", headline:'أيقظ <br><span>إمبراطورية البلورات</span>',
      subhead:"ادمج البلورات القديمة، وطوّر جزيرتك، واحكم السماء.", gold:"ذهب", energy:"طاقة", level:"المستوى",
      workshop:"ورشة العمل", mergeTitle:"دمج البلورات", stage:"المرحلة",
      mergeHint:"اضغط على خانة فارغة لاستدعاء بلورة. ادمج بلورتين من المستوى نفسه.",
      summon:"استدعاء بلورة", shuffle:"خلط", welcome:"بلورتك الأولى تنتظرك. ابدأ بناء إمبراطوريتك!",
      daily:"المهمة اليومية", questTitle:"مملكة تنمو", questText:"أنشئ بلورة من المستوى 3 لتحصل على مكافأة ملكية.",
      claim:"استلام +50", kingdom:"المملكة", upgradeTitle:"تطوير الجزيرة",
      upgradeText:"وسّع مملكتك العائمة وافتح مستواها التالي.", upgrade:"تطوير",
      islandTier:"مستوى الجزيرة", howTo:"طريقة اللعب",
      tipText:"استدعِ البلورات، ثم اضغط على بلورة وأخرى من المستوى نفسه لدمجهما. المستويات الأعلى تمنح ذهباً أكثر.",
      footer:"مملكة صغيرة وسماء بلا حدود.", reset:"إعادة التقدم",
      noEnergy:"الطاقة غير كافية. انتظر أو طوّر جزيرتك.", noSpace:"اللوحة ممتلئة. ادمج البلورات لإيجاد مساحة.",
      summoned:"ظهرت بلورة جديدة!", selected:"تم اختيار البلورة. اختر أخرى من المستوى نفسه.",
      merged:"دمج رائع! حصلت على الذهب.", mismatch:"اختر بلورة من المستوى نفسه.",
      shuffled:"تم ترتيب اللوحة من جديد.", noGold:"الذهب غير كافٍ.", upgraded:"لقد نمت جزيرتك!",
      claimed:"استلمت المكافأة الملكية: +50 ذهب.", resetConfirm:"هل تريد حذف كل تقدمك المحفوظ؟",
      maxLevel:"هذه البلورة في أعلى مستوى.", install:"تثبيت اللعبة"
    }
  };
  const gems = ["","💠","🔹","🔷","💎","🔮","✨","🌟","👑"];
  const colors = ["","#8be9ff","#62b9ff","#8b9cff","#c19aff","#f08bdb","#ffcf76","#b9f6d0","#fff0a6"];
  let state = load();
  let selected = null, lang = state.lang || "en", sound = false;
  const board = $("board");

  function fresh() {
    const cells = Array(SIZE).fill(0);
    cells[12] = 1;
    return {cells,gold:120,energy:20,maxEnergy:20,xp:0,level:1,stage:1,tier:1,questDone:false,questClaimed:false,lang:"en",lastEnergy:Date.now()};
  }
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem("gemEmpireSave"));
      if (!saved || !Array.isArray(saved.cells) || saved.cells.length !== SIZE) return fresh();
      return {...fresh(),...saved};
    } catch (_) { return fresh(); }
  }
  function save() {
    state.lang = lang;
    localStorage.setItem("gemEmpireSave", JSON.stringify(state));
  }
  function say(key) { $("message").textContent = translations[lang][key] || key; }
  function translate() {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.body.classList.toggle("rtl", lang === "ar");
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key] !== undefined) el.innerHTML = t[key];
    });
    $("langBtn").textContent = lang === "en" ? "عربي" : "EN";
    render();
  }
  function recoverEnergy() {
    const now = Date.now(), elapsed = Math.floor((now - (state.lastEnergy || now)) / 60000);
    if (elapsed > 0 && state.energy < state.maxEnergy) {
      state.energy = Math.min(state.maxEnergy, state.energy + elapsed);
      state.lastEnergy = now;
    }
  }
  function render() {
    recoverEnergy();
    board.innerHTML = "";
    state.cells.forEach((level,index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile" + (level ? "" : " empty") + (selected === index ? " selected" : "");
      tile.setAttribute("role","gridcell");
      tile.setAttribute("aria-label", level ? `Crystal level ${level}, tile ${index+1}` : `Empty tile ${index+1}`);
      if (level) {
        const gem = document.createElement("span");
        gem.className = "gem"; gem.textContent = gems[Math.min(level,MAX_LEVEL)];
        gem.style.color = colors[Math.min(level,MAX_LEVEL)];
        const badge = document.createElement("span");
        badge.className = "gem-level"; badge.textContent = `Lv.${level}`;
        tile.append(gem,badge);
      }
      tile.addEventListener("click", () => tapTile(index));
      board.appendChild(tile);
    });
    $("goldValue").textContent = Math.floor(state.gold);
    $("energyValue").textContent = `${state.energy}/${state.maxEnergy}`;
    $("levelValue").textContent = state.level;
    $("stageValue").textContent = state.stage;
    $("tierValue").textContent = state.tier;
    $("upgradeCost").textContent = upgradeCost();
    $("upgradeBtn").disabled = state.gold < upgradeCost() || state.tier >= 10;
    $("summonBtn").disabled = state.energy < 2 || !state.cells.includes(0);
    $("shuffleBtn").disabled = state.gold < 30;
    $("questProgress").style.width = state.questDone ? "100%" : "0%";
    $("questStatus").textContent = state.questDone ? "1 / 1" : "0 / 1";
    $("claimBtn").disabled = !state.questDone || state.questClaimed;
    save();
  }
  function tapTile(index) {
    const level = state.cells[index];
    if (!level) {
      if (selected !== null) { selected = null; render(); }
      else summonAt(index);
      return;
    }
    if (selected === null) {
      selected = index; say("selected"); render(); return;
    }
    if (selected === index) { selected = null; render(); return; }
    const from = selected; selected = null;
    if (state.cells[from] !== level) { say("mismatch"); render(); return; }
    if (level >= MAX_LEVEL) { say("maxLevel"); render(); return; }
    state.cells[from] = 0;
    state.cells[index] = level + 1;
    state.gold += 5 * (level + 1);
    state.xp += 10 * (level + 1);
    if (state.xp >= state.level * 100) { state.xp = 0; state.level++; state.stage = Math.max(state.stage,state.level); }
    if (level + 1 >= 3) state.questDone = true;
    say("merged"); render();
  }
  function summonAt(index) {
    if (state.energy < 2) { say("noEnergy"); return; }
    if (state.cells[index] !== 0) return;
    state.energy -= 2; state.lastEnergy = Date.now();
    state.cells[index] = 1;
    say("summoned"); render();
  }
  function summon() {
    const empty = state.cells.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
    if (!empty.length) { say("noSpace"); return; }
    summonAt(empty[Math.floor(Math.random()*empty.length)]);
  }
  function upgradeCost() { return state.tier * 100; }
  function upgrade() {
    const cost = upgradeCost();
    if (state.tier >= 10) return;
    if (state.gold < cost) { say("noGold"); return; }
    state.gold -= cost; state.tier++; state.maxEnergy = Math.min(40,20+state.tier*2);
    state.energy = Math.min(state.maxEnergy,state.energy+5);
    say("upgraded"); render();
  }
  function shuffle() {
    if (state.gold < 30) { say("noGold"); return; }
    state.gold -= 30;
    const occupied = state.cells.filter(v=>v>0);
    for (let i=occupied.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [occupied[i],occupied[j]]=[occupied[j],occupied[i]];
    }
    state.cells = Array(SIZE).fill(0);
    occupied.forEach((v,i)=>state.cells[i]=v);
    say("shuffled"); render();
  }
  $("summonBtn").addEventListener("click",summon);
  $("shuffleBtn").addEventListener("click",shuffle);
  $("upgradeBtn").addEventListener("click",upgrade);
  $("claimBtn").addEventListener("click",()=>{
    if (!state.questDone || state.questClaimed) return;
    state.gold += 50; state.questClaimed = true; say("claimed"); render();
  });
  $("langBtn").addEventListener("click",()=>{lang=lang==="en"?"ar":"en";translate();save();});
  $("soundBtn").addEventListener("click",()=>{sound=!sound;$("soundBtn").textContent=sound?"♫":"♪";});
  $("resetBtn").addEventListener("click",()=>{
    if (!window.confirm(translations[lang].resetConfirm)) return;
    state=fresh();lang=state.lang;selected=null;translate();say("welcome");render();
  });
  window.addEventListener("pagehide",save);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){recoverEnergy();render();}});
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  }
  translate(); say("welcome");
})();
