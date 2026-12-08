/* Cosmetics Welle 1 – UI-Designs (Slot ui): zucker, retro (gewöhnlich), neon (episch), gold (legendär).
   Theme-System: Klasse .uiT-<key> am Wurzelelement setzt CSS-Variablen (--ink, --cream, --gold, --pn1..3 Fenster, --ch1..2 Chips,
   --co1..2 Münz-Pillen, --scrim Abdunklung) und gibt Bausteinen (Fenster, Bänder, Knöpfe, Kacheln, Listen, Shop, Toasts, Balken)
   ihren Stil – nur Optik, gleiche Größen und Touch-Ziele. Dieselbe Klasse auf einem Container zeigt das Theme in der Vorschau,
   ohne das echte UI umzuschalten. Schriften: nur Systemschriften. Raritätsfarben bleiben unverändert. */
CosMods.def('ui', function (X) {
  'use strict';
  const K = ['zucker', 'retro', 'neon', 'gold'];
  const css = `
/* ---------- Zuckerwatte: Pastell, runde Formen, Zuckerguss-Ränder ---------- */
.uiT-zucker{--ink:#5a2a5a;--cream:#fff7fb;--gold:#ffd36e;--pn1:#f39bc8;--pn2:#dc7cb4;--pn3:#c2609c;--ch1:#e889bd;--ch2:#bf5f9a;--co1:#d27aae;--co2:#a24f86;--scrim:rgba(90,30,70,.5)}
.uiT-zucker .panel{border-radius:36px;box-shadow:inset 0 7px 0 rgba(255,255,255,.65),inset 0 -6px 0 rgba(160,60,120,.18),0 8px 0 var(--ink),0 30px 60px rgba(90,20,70,.45)}
.uiT-zucker .ribbon{--top:#a8f0d8;--bot:#4fc9a0;border-radius:22px}
.uiT-zucker .c-green.c-green{--top:#b9f5a4;--bot:#5cc76a}.uiT-zucker .c-blue.c-blue{--top:#c4ebff;--bot:#6cb4ea}.uiT-zucker .c-orange.c-orange{--top:#ffe3a8;--bot:#ffa84f}
.uiT-zucker .c-purple.c-purple{--top:#ead2ff;--bot:#b48cff}.uiT-zucker .c-pink.c-pink{--top:#ffc9e0;--bot:#ff7fb2}.uiT-zucker .c-gray.c-gray{--top:#efe6f2;--bot:#bfaec8}
.uiT-zucker .cb,.uiT-zucker .tileBtn{border-radius:28px}
.uiT-zucker .cb::after,.uiT-zucker .tileBtn::after{content:"";position:absolute;left:12%;right:12%;top:-3px;height:7px;border-radius:7px;background:repeating-linear-gradient(90deg,#fff 0 14px,rgba(255,255,255,.55) 14px 18px);pointer-events:none}
.uiT-zucker .top3{background:linear-gradient(180deg,#e79ac8,#b86aa0)}
.uiT-zucker .rRow,.uiT-zucker .item,.uiT-zucker .cosCard{border-radius:22px}
.uiT-zucker .achBar i,.uiT-zucker .crBar i{background:repeating-linear-gradient(-45deg,#ff9bc8 0 8px,#ffc2dc 8px 16px)}
.uiT-zucker #toast{border-radius:28px;box-shadow:inset 0 4px 0 #fff,0 4px 0 var(--ink),0 14px 30px rgba(90,20,70,.35)}

/* Einstellungen-Popup in allen Themes */
.uiT-zucker .sndCard,.uiT-retro .sndCard,.uiT-neon .sndCard,.uiT-gold .sndCard{background:linear-gradient(180deg,var(--pn1),var(--pn3))}
.uiT-retro .sndCard{border-radius:6px;box-shadow:0 0 0 3px #39ff6a,6px 8px 0 #000}
.uiT-neon .sndCard{box-shadow:0 0 0 2px #ff2bd6,0 0 22px 4px rgba(255,43,214,.45)}
.uiT-gold .sndCard{border-color:#b98410;box-shadow:inset 0 0 0 2px #e9b52f,0 8px 0 #2a1606}
/* ---------- Retro-Arcade: Pixelkanten, harte Schatten, CRT ---------- */
.uiT-retro{--ink:#000000;--cream:#e9f6e2;--gold:#ffd23f;--pn1:#1d1d44;--pn2:#15153a;--pn3:#0d0d26;--ch1:#24245a;--ch2:#15153a;--co1:#24245a;--co2:#101030;--scrim:rgba(0,0,0,.62)}
.uiT-retro .panel{border-radius:6px;background-image:repeating-linear-gradient(0deg,rgba(57,255,106,.05) 0 2px,transparent 2px 5px),linear-gradient(180deg,var(--pn1),var(--pn3));box-shadow:0 0 0 3px #39ff6a,0 0 0 6px #000,8px 10px 0 6px rgba(0,0,0,.6)}
.uiT-retro .ribbon{--top:#ff4d4d;--bot:#c81e1e;border-radius:3px;font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;font-size:24px;letter-spacing:0;box-shadow:inset 0 -4px 0 rgba(0,0,0,.3),4px 4px 0 #000}
.uiT-retro .cb,.uiT-retro .tileBtn,.uiT-retro .rb,.uiT-retro .chip,.uiT-retro .coins,.uiT-retro .top3,.uiT-retro .item,.uiT-retro .rRow,.uiT-retro .cosCard,.uiT-retro .tabs,.uiT-retro .tab,.uiT-retro #toast{border-radius:5px}
.uiT-retro .rb{border-radius:6px}
.uiT-retro .cb,.uiT-retro .tileBtn{box-shadow:inset 0 -5px 0 rgba(0,0,0,.28),5px 6px 0 #000}
.uiT-retro .cb::before,.uiT-retro .tileBtn::before,.uiT-retro .rb::before{border-radius:2px;height:5px;top:5px;background:rgba(255,255,255,.55)}
.uiT-retro .chip,.uiT-retro .top3{box-shadow:0 0 0 2px #39ff6a,4px 5px 0 #000}
.uiT-retro .top3{background:linear-gradient(180deg,#24245a,#15153a)}
.uiT-retro .achBar,.uiT-retro .crBar{border-radius:2px}.uiT-retro .achBar i,.uiT-retro .crBar i{background:repeating-linear-gradient(90deg,#39ff6a 0 8px,#1f9a3a 8px 10px)}
.uiT-retro #toast{font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;font-size:15px;box-shadow:4px 4px 0 #000}

/* ---------- Neon-Nacht: dunkle Flächen, Leuchtkanten ---------- */
.uiT-neon{--ink:#05010f;--cream:#f4ecff;--gold:#ffe24d;--pn1:#24104a;--pn2:#170a33;--pn3:#0c0520;--ch1:#24104a;--ch2:#120626;--co1:#1c0b3a;--co2:#0c0520;--scrim:rgba(5,1,15,.7)}
.uiT-neon .panel{box-shadow:0 0 0 2px #ff2bd6,0 0 22px 4px rgba(255,43,214,.45),inset 0 0 26px rgba(37,232,255,.12),0 30px 60px rgba(0,0,0,.6)}
.uiT-neon .ribbon{--top:#ff4fe0;--bot:#9b1fa0;box-shadow:0 0 0 2px #25e8ff,0 0 18px rgba(37,232,255,.6),0 5px 0 var(--ink)}
.uiT-neon .cb,.uiT-neon .tileBtn{box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),0 6px 0 var(--ink),0 0 16px rgba(255,43,214,.45)}
.uiT-neon .chip,.uiT-neon .top3,.uiT-neon .coins{box-shadow:0 0 0 2px #25e8ff,0 0 14px rgba(37,232,255,.45),0 4px 0 var(--ink)}
.uiT-neon .top3{background:linear-gradient(180deg,#24104a,#120626)}
.uiT-neon .rRow,.uiT-neon .item,.uiT-neon .cosCard{box-shadow:inset 0 0 0 2px rgba(255,43,214,.35),0 3px 0 var(--ink),0 0 10px rgba(255,43,214,.25)}
.uiT-neon .cosCard{box-shadow:inset 0 0 0 3px var(--c2),0 4px 0 var(--ink),0 0 12px rgba(255,43,214,.3)}
.uiT-neon .achBar i,.uiT-neon .crBar i{background:linear-gradient(90deg,#ff2bd6,#25e8ff);box-shadow:0 0 8px #ff2bd6}
.uiT-neon #toast{box-shadow:0 0 0 2px #25e8ff,0 0 16px rgba(37,232,255,.55),0 4px 0 var(--ink)}

/* ---------- Gold und Luxus: Burgunder, Goldkanten, Marmor, Serifen in Überschriften ---------- */
.uiT-gold{--ink:#2a1606;--cream:#fbf7ee;--gold:#ffd23f;--pn1:#7a1f33;--pn2:#541325;--pn3:#2e0812;--ch1:#6a1a2c;--ch2:#3a0b18;--co1:#4a1222;--co2:#2a0810;--scrim:rgba(30,6,12,.66)}
.uiT-gold .panel{border-color:#b98410;box-shadow:inset 0 0 0 3px #3a1a08,inset 0 0 0 5px #e9b52f,inset 0 4px 0 6px rgba(255,240,200,.15),0 8px 0 #2a1606,0 30px 60px rgba(0,0,0,.55)}
.uiT-gold .ribbon{--top:#fff1a8;--bot:#c88c10;border-color:#6a4300;font-family:Georgia,"Times New Roman",serif;letter-spacing:.03em;text-shadow:0 2px 0 #4a2a00,1px 0 0 #4a2a00,-1px 0 0 #4a2a00,0 -1px 0 #4a2a00}
.uiT-gold .cb,.uiT-gold .tileBtn,.uiT-gold .rb{border-color:#6a4300}
.uiT-gold .cb::after{content:"";position:absolute;inset:3px;border-radius:18px;border:1.5px solid rgba(255,240,190,.55);pointer-events:none}
.uiT-gold .chip,.uiT-gold .top3,.uiT-gold .coins{border-color:#b98410;box-shadow:inset 0 0 0 2px rgba(255,220,140,.35),0 4px 0 #2a1606}
.uiT-gold .top3{background:linear-gradient(180deg,#6a1a2c,#3a0b18)}
.uiT-gold .rRow,.uiT-gold .item,.uiT-gold .cosCard,.uiT-gold #toast{background-image:linear-gradient(115deg,transparent 30%,rgba(140,120,100,.12) 32%,transparent 36%,transparent 62%,rgba(140,120,100,.1) 64%,transparent 68%);border-color:#8a5a00}
.uiT-gold .achBar i,.uiT-gold .crBar i{background:linear-gradient(180deg,#fff3b0,#d99a00)}
`;
  const apply = key => { const h = document.documentElement; K.forEach(k => h.classList.remove('uiT-' + k)); if (key) h.classList.add('uiT-' + key); };
  return {
    apply(it) { document.documentElement.classList.remove('cosUi'); apply(it.theme); },
    off() { apply(null); },
    thumb(it) {
      const d = document.createElement('div'); d.className = 'cthumb uiThumb uiT-' + it.theme;
      d.innerHTML = '<i class="p"></i><i class="b c-green"></i><i class="b c-blue"></i>';
      return d;
    },
    /* Vorschau: Beispiel-Oberfläche im Theme (Container-Klasse, echtes UI bleibt) */
    stage(box, it) {
      const w = document.createElement('div'); w.className = 'uiStage uiT-' + it.theme;
      w.innerHTML = '<div class="panel mini"><div class="ribbon c-orange">Beispiel</div><p class="psub">So sehen Fenster, Knöpfe und Listen aus.</p>' +
        '<div class="uiRow"><span class="coins"><svg class="ci"><use href="#coin"/></svg><b>1.250</b></span><span class="chip uiChip"><b>2.945</b><small>Punkte</small></span></div>' +
        '<div class="achBar"><i style="width:62%"></i><span>62 / 100</span></div>' +
        '<div class="rRow"><i class="medal m1">1</i><span class="nm"><b></b><small>Bestenliste</small></span><span class="sc">12.345</span></div>' +
        '<div class="uiBtns"><span class="cb small c-green">Weiter</span><span class="cb small c-blue">Zurück</span></div></div>' +
        '<div class="uiToast">Gekauft: Beispiel</div>';
      w.querySelector('.rRow b').textContent = 'Du';
      box.appendChild(w);
      return 'replace';
    },
    css: css +
      '.uiThumb{position:relative;width:54px;height:54px;border-radius:12px;background:linear-gradient(180deg,var(--pn1,#7d60f7),var(--pn3,#4127b2));border:3px solid var(--ink,#1b0f4a);overflow:hidden}' +
      '.uiThumb .p{position:absolute;left:6px;right:6px;top:6px;height:12px;border-radius:5px;background:var(--cream)}' +
      '.uiThumb .b{position:absolute;bottom:7px;width:18px;height:12px;border-radius:5px;background:linear-gradient(180deg,var(--top),var(--bot));border:2px solid var(--ink)}.uiThumb .b.c-green{left:7px}.uiThumb .b.c-blue{right:7px}' +
      '.uiStage{width:100%;max-width:340px;margin:0 auto 6px;padding:24px 2px 4px}.uiStage .panel.mini{width:100%;margin:0;padding:30px 12px 14px;transform:none;opacity:1;display:flex;flex-direction:column;gap:10px}' +
      '.uiStage .panel.mini>*{transform:none!important;opacity:1!important}.uiStage .ribbon{font-size:20px;top:-22px;transform:none;padding:5px 18px 7px}' +
      '.uiStage .psub{margin:0;font-size:14px}.uiRow{display:flex;justify-content:center;align-items:center;gap:12px}.uiChip{display:inline-flex;flex-direction:column;align-items:center;padding:3px 12px 5px}.uiChip b{font-size:18px;text-shadow:var(--ts-s)}.uiChip small{font-size:11px;color:var(--gold)}' +
      '.uiStage .coins{height:34px;font-size:17px;margin-left:16px}.uiStage .coins>.ci{width:38px;height:38px;margin-top:-19px;left:-16px}' +
      '.uiStage .achBar{margin:0}.uiBtns{display:flex;gap:8px}.uiBtns .cb{min-height:42px;font-size:16px;margin:0!important}' +
      '.uiToast{width:max-content;max-width:100%;margin:12px auto 0;padding:7px 16px 9px;border-radius:22px;font-size:15px;font-weight:700;color:var(--ink);background:var(--cream);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink)}'
  };
});
