/* Cosmetics Welle 1 – UI-Designs (Slot ui): zucker, retro (gewöhnlich), neon (episch), gold (legendär).
   Theme-System: Klasse .uiT-<key> am Wurzelelement. Sie setzt
     - die Vertrags-Variablen des Spiels (--ink, --cream, --gold, --pn1..3 Fenster, --ch1..2 Chips, --co1..2 Münz-Pillen, --scrim,
       --bg1..3 Spielfeld-Grund, solange kein Hintergrund-Cosmetic sie überschreibt),
     - eigene Variablen (--u…: Menü-Bühne, vertiefte Flächen, Auswahlfarbe, Nebentexte, Karten-Schatten …), aus denen ein
       gemeinsamer Regelblock alle Bausteine einfärbt,
     - und je Thema das Material: Zucker = Bonbon mit Glasur, Retro = Pixelkanten und Röhrenbild, Neon = dunkles Glas mit
       Leuchtröhren, Gold = Burgund mit Goldkanten und Marmor.
   Nur Optik: keine Größen, Abstände, Touch-Ziele. Schriften: nur Systemschriften (Retro-Bänder Monospace, Gold-Bänder Georgia,
   beide kleiner gesetzt, damit die Bänder so breit bleiben wie mit der Standardschrift). Karten bleiben hell und die Tusche
   dunkel (viele Texte nutzen --ink als Schriftfarbe). Raritäts-, Stufen- und Kistenfarben bleiben unverändert.
   Dieselbe Klasse auf einem Container zeigt das Theme in der Vorschau, ohne das echte UI umzuschalten. */
CosMods.def('ui', function (X) {
  'use strict';
  const K = ['zucker', 'retro', 'neon', 'gold'];
  const ALL = '[class*="uiT-"]';
  const svg = (body, w, h) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>') + '")';
  /* Knöpfe: alle Arten, die eine „Tiefe“ (--d, harte Unterkante) haben */
  const BTN = ':is(.cb,.tileBtn,.pw,.pwIcon,.lkOpt,.rb,.buy,.sndX)';
  /* Pixel-Kontur: vier versetzte Schatten ergeben einen Rand ohne Eckpixel (abgestufte Ecke), darunter die Tiefe */
  const px = (w, c) => '-' + w + 'px 0 0 ' + c + ',' + w + 'px 0 0 ' + c + ',0 -' + w + 'px 0 ' + c + ',0 ' + w + 'px 0 ' + c;
  const pxDeep = (w, c) => px(w, c) + ',-' + w + 'px var(--d) 0 ' + c + ',' + w + 'px var(--d) 0 ' + c + ',0 calc(var(--d) + ' + w + 'px) 0 ' + c;

  /* ---- Bilder (Inline-SVG) ---- */
  const DRIP_D = 'M0 0H96V7H93C90 7 90 9 90 11 90 13.5 88.5 15 86.5 15 84.5 15 83 13.5 83 11 83 9 83 7 80 7H76C73 7 73 10 73 13 73 16.5 71 19 68.5 19 66 19 64 16.5 64 13 64 10 64 7 61 7H52C49 7 49 11 49 15 49 19.5 47 23 44 23 41 23 39 19.5 39 15 39 11 39 7 36 7H27C24 7 24 9 24 11 24 13 22.5 14 21 14 19.5 14 18 13 18 11 18 9 18 7 15 7H0Z';
  const DRIP = svg('<path d="' + DRIP_D + '" fill="#7a1f66" fill-opacity=".28" transform="translate(0 2.5)"/><path d="' + DRIP_D + '" fill="#fff"/><path d="M41 12v6M66 10v4M20.5 9v2" stroke="#ffd3e8" stroke-width="1.6" stroke-linecap="round"/>', 96, 26);
  const SPRINKLES = svg('<g opacity=".22"><rect x="14" y="20" width="13" height="4.4" rx="2.2" fill="#fff" transform="rotate(-28 20 22)"/><rect x="70" y="12" width="13" height="4.4" rx="2.2" fill="#aef5dd" transform="rotate(35 76 14)"/><rect x="104" y="58" width="13" height="4.4" rx="2.2" fill="#ffe9a0" transform="rotate(-60 110 60)"/><rect x="40" y="70" width="13" height="4.4" rx="2.2" fill="#cfeaff" transform="rotate(12 46 72)"/><rect x="8" y="112" width="13" height="4.4" rx="2.2" fill="#ffe9a0" transform="rotate(48 14 114)"/><rect x="78" y="104" width="13" height="4.4" rx="2.2" fill="#fff" transform="rotate(-15 84 106)"/><rect x="120" y="126" width="13" height="4.4" rx="2.2" fill="#aef5dd" transform="rotate(70 126 128)"/><circle cx="56" cy="38" r="2.4" fill="#fff"/><circle cx="118" cy="24" r="2.4" fill="#ffe9a0"/><circle cx="30" cy="92" r="2.4" fill="#cfeaff"/></g>', 144, 144);
  const MARBLE = svg('<g fill="none" stroke-linecap="round"><path d="M-10 34C30 22 52 58 96 44s70-34 134-12" stroke="#a89878" stroke-opacity=".3" stroke-width="1.6"/><path d="M52 46c10 16 4 34 22 52s8 34 30 52" stroke="#a89878" stroke-opacity=".22" stroke-width="1.2"/><path d="M-10 118c36-14 60 6 98-8s66-26 132-6" stroke="#a89878" stroke-opacity=".24" stroke-width="1.3"/><path d="M150 26c-8 22 10 40-2 62s6 36-6 60" stroke="#a89878" stroke-opacity=".18" stroke-width="1"/><path d="M96 44c18 10 34 6 50 22" stroke="#c9982a" stroke-opacity=".3" stroke-width=".9"/><path d="M20 108c8-12 22-12 30-26" stroke="#c9982a" stroke-opacity=".26" stroke-width=".8"/></g>', 220, 150);
  const decoCorner = r => svg('<g transform="rotate(' + r + ' 15 15)" fill="none" stroke-linecap="round"><path d="M3 22V8a5 5 0 0 1 5-5h14" stroke="#f3c84a" stroke-width="1.8"/><path d="M8 22V11a3 3 0 0 1 3-3h11" stroke="#c9982a" stroke-width="1.2"/><path d="M14 14l3-3 3 3-3 3z" fill="#f3c84a" stroke="none"/></g>', 30, 30);
  const GOLDB = 'linear-gradient(160deg,#fff3b0,#e9b52f 28%,#a8740a 50%,#f3c84a 72%,#fff1a8)';   // Goldkante (Metallverlauf)
  const SCAN = 'repeating-linear-gradient(0deg,rgba(57,255,106,.05) 0 2px,rgba(57,255,106,0) 2px 4px)';   // Röhrenzeilen auf dunklem Grund
  const SCANL = 'repeating-linear-gradient(0deg,rgba(20,70,35,.055) 0 1px,rgba(20,70,35,0) 1px 3px)';     // … auf hellen Karten

  /* ---- Farbklassen je Thema: [oben, unten] für Grün, Blau, Orange, Violett, Pink, Grau ---- */
  const PAL = {
    zucker: { green: ['#c9f7a8', '#63cf72'], blue: ['#cdeeff', '#6cb6f0'], orange: ['#ffeab4', '#ffa750'], purple: ['#efd9ff', '#b592ff'], pink: ['#ffd3e6', '#ff7fb4'], gray: ['#f3ecf6', '#c1b0ca'] },
    retro: { green: ['#6bff8f', '#16b84a'], blue: ['#6fc3ff', '#2a6ef0'], orange: ['#ffe066', '#ff9a1a'], purple: ['#c79bff', '#7a3ff0'], pink: ['#ff8a9a', '#e0264a'], gray: ['#c9c9de', '#7a7a9c'] },
    neon: { green: ['#5dffb0', '#00d67a'], blue: ['#6fe3ff', '#1e90ff'], orange: ['#ffe066', '#ff9420'], purple: ['#cf9bff', '#8a4bff'], pink: ['#ff7ae0', '#ff1fb0'], gray: ['#b7b0d6', '#6a6294'] },
    gold: { green: ['#63d98f', '#0f7a45'], blue: ['#6fabff', '#1c3fa8'], orange: ['#ffe27a', '#d98a00'], purple: ['#bb90ff', '#5a23b8'], pink: ['#ff7d98', '#a3123f'], gray: ['#dcd5c6', '#8a8272'] }
  };
  /* Farbklassen (doppelte Klasse wie im Spiel), Standardfarben der Bausteine ohne Klasse, dazu die Zustände, die im Spiel per
     Klasse umfärben und sonst von den Farbklassen überdeckt würden: „zu teuer“ (grau), „bestätigen“ (orange), „spielt gerade“ (pink) */
  const pal = k => { const P = PAL[k], T = '.uiT-' + k + ' ', v = c => '{--top:' + P[c][0] + ';--bot:' + P[c][1] + '}';
    return Object.keys(P).map(c => T + '.c-' + c + '.c-' + c + v(c)).join('') +
      T + ':is(.cb,.buy,.lkOpt)' + v('green') + T + '.rb' + v('blue') + T + '.tileBtn' + v('orange') + T + '.sndX' + v('pink') +
      T + ':is(.cb,.buy).poor.poor' + v('gray') + T + '.buy.confirm.confirm' + v('orange') + T + '.cosPlay.on.on' + v('pink') +
      T + '.cosFoot.price{background:linear-gradient(180deg,' + P.green[0] + ',' + P.green[1] + ')}' + T + '.cosFoot.price.poor{background:linear-gradient(180deg,' + P.gray[0] + ',' + P.gray[1] + ')}'; };

  /* ---- Gemeinsame Regeln: Bausteine aus den Theme-Variablen ---- */
  let css = `
${ALL} #scrStart{background:var(--uStage)}
${ALL} .rays{background:repeating-conic-gradient(var(--uRay) 0deg 9deg,transparent 9deg 18deg)}
${ALL} .sndCard{background:linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 50%,var(--pn3) 100%)}
${ALL} .sndCard::after{background:var(--pn1)}${ALL} .sndCard.up::after{background:var(--pn3)}
${ALL} .top3{background:linear-gradient(180deg,var(--ch1),var(--ch2))}
${ALL} .cosProfCard{background:linear-gradient(180deg,var(--pn2),var(--pn3))}
${ALL} :is(.tabs,.cosSeg,.sndRow,.crHour,.crPend,.lkScan,.chain,.hcGrid,.crInfoSec,.revLives,.coinGain,.cosSort,.cosChip:not(.on)){background-color:var(--uIn)}
${ALL} :is(.tab.on,.cosChip.on:not(.tc1,.tc2,.tc3,.tc4,.tc5,.tc6)){background:linear-gradient(180deg,var(--uA1),var(--uA2));color:var(--uAt);text-shadow:var(--uAs)}
${ALL} .sl .fi{background:linear-gradient(180deg,var(--uA1),var(--uA2))}
${ALL} .sl .tr,${ALL} .sndChk .box{background:var(--uTrk)}
${ALL} :is(.psub,.rankStatus,.rankEmpty,.achSum,.dInfo,.dNote,.lkHint,.cosSlotName,.top3Note,.bestRow,.nextRow,.crHour p,.crStockLbl,.crStockTxt small,.sndChk small,.nameLink,.crJumps,.crSrcRow small){color:var(--uSub)}
${ALL} :is(.tab,.cosChip,.cosSeg button,.cosSubChip):not(.on){color:var(--uSub)}
${ALL} .dTitle{color:var(--uHl)}${ALL} .dNo{color:var(--uHl);background:var(--uHlB)}
${ALL} :is(.info>span:not(.bonus),.cosFoot:not(.price):not(.eq),.cosPackSub,.cosSlotTx small,.cosCnt,.achTx small,.rRow:not(.dark) .nm small,.dHead,.dRules li,.dTimer,.stat .lbl,.lkMe small,.lkMe .lbl,.dStats .stat small){color:var(--uCt)}
${ALL} :is(.item,.stat,.dCard,.lkMe,.cosPack){box-shadow:var(--uC4)}
${ALL} :is(.rRow:not(.dark),.cosSlotRow){box-shadow:var(--uC3)}
.pc${ALL} .item:hover{box-shadow:var(--uC4h)}
${ALL} .coins.gems{background:linear-gradient(180deg,var(--uG1),var(--uG2))}
${ALL} .medal:not(.m1,.m2,.m3){background:linear-gradient(180deg,var(--uM1),var(--uM2))}
${ALL} :is(.nextBox .tag,.playRec){background:linear-gradient(var(--uT1),var(--uT2))}${ALL} .crTimer{background:var(--uT2)}
${ALL} :is(.cb,.tileBtn){--d:6px}${ALL} :is(.pw,.pwIcon,.lkOpt,.top3){--d:5px}${ALL} :is(.rb,.buy){--d:4px}${ALL} .sndX{--d:3px}
${ALL} :is(.cb,button.tileBtn,.pw,.lkOpt,.top3,.rb,.sndX):is(:active,.pressed){--d:1px}${ALL} .buy:is(:active,.pressed){--d:0px}
`;
  /* Knopf-Schatten je Thema (nutzt --d des Knopfs); der aktive Power-up-Knopf behält seinen weißen Leuchtring */
  const btnShadow = (k, sh) => { css += '.uiT-' + k + ' ' + BTN + ',.uiT-' + k + ' .top3{box-shadow:' + sh + '}.uiT-' + k + ' .pw.active{box-shadow:' + sh + ',0 0 0 4px #fff,0 0 28px 6px rgba(255,255,255,.55)}'; };

  /* =====================================================================
     ZUCKERWATTE – Bonbon-Pastell, Glasur, weiche Formen
     ===================================================================== */
  css += `
.uiT-zucker{--ink:#5b2356;--cream:#fff8fb;--gold:#ffe27a;--pn1:#c8458f;--pn2:#b23a86;--pn3:#8c2a74;--ch1:#cf4f9b;--ch2:#a2367f;--co1:#93387f;--co2:#6c2763;--scrim:rgba(84,26,74,.62);
  --bg1:#3f1757;--bg2:#6c2f8f;--bg3:#35124c;
  --uStage:radial-gradient(130% 75% at 50% 32%,#ffb8dc 0%,#f582bf 36%,#b857aa 70%,#70399a 100%);--uRay:rgba(255,255,255,.16);
  --uIn:rgba(104,20,86,.42);--uA1:#fff3b4;--uA2:#ffb35c;--uAt:#5b2356;--uAs:0 1px 0 rgba(255,255,255,.75);--uSub:#ffeaf5;--uHl:#b23a86;--uHlB:#ffe3f0;--uCt:#8a4a7a;--uTrk:#7a2468;
  --uC4:inset 0 3px 0 #fff,inset 0 -4px 0 rgba(214,92,150,.2),0 4px 0 var(--ink);--uC3:inset 0 2px 0 #fff,inset 0 -3px 0 rgba(214,92,150,.2),0 3px 0 var(--ink);
  --uC4h:inset 0 3px 0 #fff,inset 0 -4px 0 rgba(214,92,150,.2),0 7px 0 var(--ink),0 16px 24px rgba(90,20,70,.28);
  --uG1:#34a585;--uG2:#1d6b5a;--uM1:#ffc9e3;--uM2:#e0569f;--uT1:#7ee0c0;--uT2:#2fa888}
html.uiT-zucker{background-color:#3f1757}
${pal('zucker')}
.uiT-zucker .panel{border-radius:36px;background:${DRIP} 50% 0/96px 26px repeat-x,${SPRINKLES} 0 0/144px 144px,linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 42%,var(--pn3) 100%);
  box-shadow:inset 0 -7px 0 rgba(84,20,76,.3),0 8px 0 var(--ink),0 30px 60px rgba(90,20,70,.45)}
.uiT-zucker .sndCard{border-radius:30px;box-shadow:inset 0 4px 0 rgba(255,255,255,.5),inset 0 -5px 0 rgba(84,20,76,.3),0 6px 0 var(--ink),0 22px 40px rgba(90,20,70,.45)}
.uiT-zucker .ribbon{border-radius:24px;background-image:repeating-linear-gradient(115deg,rgba(255,255,255,.26) 0 10px,rgba(255,255,255,0) 10px 20px),linear-gradient(180deg,var(--top),var(--bot));
  box-shadow:inset 0 4px 0 rgba(255,255,255,.7),inset 0 -4px 0 rgba(120,30,100,.18),0 5px 0 var(--ink)}
.uiT-zucker .ribbon::before,.uiT-zucker .ribbon::after{filter:brightness(.86) saturate(1.15)}
.uiT-zucker .cb{border-radius:30px}.uiT-zucker .cb.small{border-radius:24px}.uiT-zucker .cb.big{border-radius:38px}.uiT-zucker .tileBtn{border-radius:30px}
.uiT-zucker :is(.pw,.pwIcon){border-radius:24px}.uiT-zucker #bar .pw{border-radius:26px}.uiT-zucker .buy{border-radius:21px}.uiT-zucker .lkOpt{border-radius:28px}
.uiT-zucker :is(.cb,.pw,.pwIcon,.buy,.tileBtn,.lkOpt)::before{left:6%;right:6%;top:3px;height:44%;border-radius:22px 22px 44px 44px;background:linear-gradient(rgba(255,255,255,.85),rgba(255,255,255,.14))}
.uiT-zucker .rb::before{background:linear-gradient(rgba(255,255,255,.85),rgba(255,255,255,.14))}
.uiT-zucker :is(.cb,.tileBtn:not(.hot))::after{content:"";position:absolute;right:8%;top:20%;width:9px;height:6px;border-radius:50%;background:#fff;opacity:.9;transform:rotate(28deg);box-shadow:-10px -4px 0 -1.5px #fff;pointer-events:none}
.uiT-zucker :is(.chip,.top3){border-radius:26px}
.uiT-zucker .chip{box-shadow:inset 0 4px 0 rgba(255,255,255,.5),inset 0 -4px 0 rgba(104,20,86,.28),0 4px 0 var(--ink),0 10px 18px rgba(90,20,70,.3)}
.uiT-zucker .coins{box-shadow:inset 0 2px 0 rgba(255,255,255,.3),inset 0 -3px 0 rgba(60,10,50,.3),0 3px 0 var(--ink)}
.uiT-zucker .nextBox{background:radial-gradient(circle at 38% 30%,#fff,#ffe6f2 55%,#ffb3d8);box-shadow:inset 0 -5px 0 rgba(214,92,150,.3),0 4px 0 var(--ink),0 10px 18px rgba(90,20,70,.3)}
.uiT-zucker .nextBox.blind::after{color:#d95aa6}
.uiT-zucker :is(.item,.cosCard,.cosPack,.achRow,.stat){border-radius:24px}.uiT-zucker :is(.rRow,.cosSlotRow){border-radius:20px}.uiT-zucker .dCard{border-radius:26px}
.uiT-zucker .tabs{border-radius:20px}.uiT-zucker .tab{border-radius:15px}.uiT-zucker .cosChip{border-radius:15px}
.uiT-zucker .achBar{background:#ffe3f0}
.uiT-zucker .achBar i{background-image:repeating-linear-gradient(-45deg,rgba(255,255,255,.45) 0 6px,rgba(255,255,255,0) 6px 12px),linear-gradient(180deg,var(--a1),var(--a2))}
.uiT-zucker .crBar i{background:repeating-linear-gradient(-45deg,#ff8fc4 0 8px,#ffc8e0 8px 16px)}
.uiT-zucker .sl .fi{background:repeating-linear-gradient(-45deg,#ffd27a 0 8px,#ffb35c 8px 16px)}
.uiT-zucker .sl .kn{background:radial-gradient(circle at 40% 32%,#fff,#ffe6f2 58%,#ffa9d2);box-shadow:inset 0 -3px 0 rgba(214,92,150,.3),0 3px 0 var(--ink)}
.uiT-zucker #toast,.uiT-zucker .uiToast{border-radius:28px;box-shadow:inset 0 3px 0 #fff,inset 0 -4px 0 rgba(214,92,150,.2),0 4px 0 var(--ink),0 14px 30px rgba(90,20,70,.35)}
.uiT-zucker .bg .a{background:radial-gradient(36% 26% at 16% 20%,rgba(255,120,190,.4),transparent 70%),radial-gradient(40% 30% at 88% 28%,rgba(130,230,200,.26),transparent 70%)}
`;
  btnShadow('zucker', 'inset 0 -5px 0 rgba(140,30,100,.2),0 var(--d) 0 var(--ink),0 calc(var(--d) + 8px) 16px rgba(100,20,80,.3)');

  /* =====================================================================
     RETRO-ARCADE – Pixelkanten, harte Farbstufen, Röhrenzeilen, Monospace-Bänder
     ===================================================================== */
  const BL = '#05050f';
  css += `
.uiT-retro{--uRad:0px;--ink:${BL};--cream:#e6f6dc;--gold:#ffd23f;--pn1:#1c1c4a;--pn2:#14143a;--pn3:#0c0c26;--ch1:#20205a;--ch2:#101036;--co1:#1a1a48;--co2:#0c0c2a;--scrim:rgba(2,2,12,.74);
  --bg1:#07071a;--bg2:#10103a;--bg3:#05050f;
  --uStage:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,rgba(255,255,255,0) 1px 3px),linear-gradient(rgba(57,255,106,.08) 1px,rgba(57,255,106,0) 1px) 50% 0/100% 26px,linear-gradient(90deg,rgba(57,255,106,.08) 1px,rgba(57,255,106,0) 1px) 50% 0/26px 100%,radial-gradient(120% 70% at 50% 34%,#2c2c92 0%,#151542 46%,#05050f 100%);
  --uRay:rgba(57,255,106,.05);
  --uIn:rgba(0,0,8,.5);--uA1:#ffe066;--uA2:#ffb81a;--uAt:${BL};--uAs:none;--uSub:#b9f5c8;--uHl:#1c1c8a;--uHlB:#cfe9c4;--uCt:#33523d;--uTrk:#05050f;
  --uC4:inset 3px 3px 0 rgba(255,255,255,.75),inset -3px -3px 0 rgba(20,70,35,.2),0 4px 0 ${BL};--uC3:inset 2px 2px 0 rgba(255,255,255,.75),inset -2px -2px 0 rgba(20,70,35,.2),0 3px 0 ${BL};
  --uC4h:inset 3px 3px 0 rgba(255,255,255,.75),inset -3px -3px 0 rgba(20,70,35,.2),0 7px 0 ${BL},0 0 0 2px #39ff6a;
  --uG1:#0f5a3a;--uG2:#06301e;--uM1:#6fc3ff;--uM2:#2a6ef0;--uT1:#ff6b6b;--uT2:#c81e1e}
html.uiT-retro{background-color:#07071a}
${pal('retro')}
.uiT-retro :is(.panel,.sndCard){border-radius:0;border-color:#39ff6a;background:${SCAN},linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 42%,var(--pn3) 100%);
  box-shadow:inset 0 0 0 3px ${BL},inset 0 0 0 5px rgba(57,255,106,.22),${px(4, BL)},8px 12px 0 rgba(0,0,0,.5)}
.uiT-retro .sndCard::after{border-radius:0;border-color:#39ff6a}
.uiT-retro .ribbon{border-radius:0;font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;font-size:24px;line-height:33px;letter-spacing:.02em;
  border-color:rgba(255,255,255,.55) rgba(0,0,0,.35) rgba(0,0,0,.35) rgba(255,255,255,.55);background:linear-gradient(180deg,var(--top) 0 54%,var(--bot) 54% 100%) border-box;box-shadow:${px(4, BL)},0 9px 0 ${BL}}
.uiT-retro .ribbon.long{font-size:clamp(14px,4.7vw,20px);line-height:calc(clamp(18px,6vw,26px) * 1.1)}.pc.uiT-retro .linkPanel .ribbon.long{font-size:22px;line-height:30.8px}
.uiT-retro .ribbon::before,.uiT-retro .ribbon::after{border-radius:0}
.uiT-retro ${BTN}:not(#_){border-radius:0}
.uiT-retro ${BTN}{border-color:rgba(255,255,255,.55) rgba(0,0,0,.35) rgba(0,0,0,.35) rgba(255,255,255,.55);background:linear-gradient(180deg,var(--top) 0 56%,var(--bot) 56% 100%) border-box}
.uiT-retro :is(.cb,.rb,.pw,.pwIcon,.buy,.tileBtn,.lkOpt)::before{left:7px;right:auto;top:5px;width:24px;height:4px;border-radius:0;background:linear-gradient(90deg,rgba(255,255,255,.9) 0 14px,rgba(255,255,255,0) 14px 18px,rgba(255,255,255,.9) 18px)}
.uiT-retro :is(.chip,.top3){border-radius:0;border-color:#39ff6a;background:${SCAN},linear-gradient(180deg,var(--ch1),var(--ch2))}
.uiT-retro .chip{box-shadow:inset 0 0 0 2px ${BL},${px(3, BL)},0 7px 0 ${BL}}
.uiT-retro :is(.coins,.chain,.playRec,.top3Tag,.crTimer,.nextBox .tag,.cntBadge,.coinGain,.revLives,.record){border-radius:0}
.uiT-retro .coins{box-shadow:inset 2px 2px 0 rgba(255,255,255,.16),inset -2px -2px 0 rgba(0,0,0,.4),0 3px 0 ${BL}}
.uiT-retro .nextBox{border-radius:0;border-color:#39ff6a;background:${SCAN},radial-gradient(circle at 50% 45%,#2c2c7a,#0c0c26 78%);box-shadow:inset 0 0 0 2px ${BL},${px(3, BL)},0 7px 0 ${BL}}
.uiT-retro .nextBox.blind::after{color:#39ff6a;text-shadow:none}
.uiT-retro :is(.item,.rRow,.cosCard,.cosPack,.cosSlotRow,.achRow,.stat,.dCard,.lkMe,.codeBox b,.nameField input,.cosThumb,.cosMini,.achMedal,.achRew,.achBar,.crBar,.dNo,.cosFoot.price,.medal,.rRow .you,.cosTitle:not([class*="ti-title_"])){border-radius:0}
.uiT-retro :is(.item,.rRow:not(.me):not(.dark),.cosCard,.cosPack,.cosSlotRow,.achRow:not(.t6),.stat,.dCard,.lkMe){background:${SCANL},var(--cream)}
.uiT-retro :is(.tabs,.tab,.cosChip,.cosSubChip,.cosSeg,.cosSeg button,.cosSort,.sndRow,.crHour,.crPend,.crStockBox,.crHistRow,.crSumRow,.crInfoSec,.crInfoTier,.crInfoHead,.crUpTile,.crInfoBtn,.lkScan,.lkWarn,.hcGrid,.soon,.crDots i,.sndChk .box,.sl .tr,.sl .kn){border-radius:0}
.uiT-retro .tab.on,.uiT-retro .cosChip.on{box-shadow:inset 2px 2px 0 rgba(255,255,255,.6),inset -2px -2px 0 rgba(0,0,0,.25),0 2px 0 ${BL}}
.uiT-retro .achBar{background:#cfe6c6}
.uiT-retro .achBar i{background-image:repeating-linear-gradient(90deg,rgba(5,5,15,0) 0 8px,rgba(5,5,15,.4) 8px 10px),linear-gradient(180deg,var(--a1),var(--a2))}
.uiT-retro .crBar i{background:repeating-linear-gradient(90deg,#39ff6a 0 8px,#128a34 8px 10px)}
.uiT-retro .sl .fi{background:repeating-linear-gradient(90deg,#39ff6a 0 8px,#128a34 8px 10px)}
.uiT-retro .sl .kn{background:#e6f6dc;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 rgba(20,70,35,.3),0 3px 0 ${BL}}
.uiT-retro #toast,.uiT-retro .uiToast{border-radius:0;font-family:ui-monospace,Menlo,Consolas,"Courier New",monospace;font-size:15px;background:${SCANL},var(--cream);box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 rgba(20,70,35,.2),${px(3, BL)},0 7px 0 ${BL}}
.uiT-retro .achPop{border-radius:0}
.uiT-retro .bg .a{background:radial-gradient(36% 26% at 16% 20%,rgba(57,255,106,.14),transparent 70%),radial-gradient(40% 30% at 88% 28%,rgba(80,120,255,.22),transparent 70%)}
.uiT-retro .bg .b{background:radial-gradient(52% 36% at 50% 102%,rgba(60,60,200,.4),transparent 70%)}
`;
  btnShadow('retro', pxDeep(3, BL));

  /* =====================================================================
     NEON-NACHT – dunkles Glas, Leuchtröhren in Magenta und Cyan
     ===================================================================== */
  const NEONFILL = 'linear-gradient(180deg,color-mix(in srgb,var(--top) 46%,#1d0b40) 0%,color-mix(in srgb,var(--bot) 72%,#10062a) 100%)';
  css += `
.uiT-neon{--ink:#07021a;--cream:#f3ebff;--gold:#ffe24d;--pn1:#27124f;--pn2:#180a36;--pn3:#0c0520;--ch1:#27124f;--ch2:#120626;--co1:#1c0b3a;--co2:#0c0520;--scrim:rgba(5,1,15,.76);
  --bg1:#090316;--bg2:#1a0a3c;--bg3:#07021a;
  --uStage:radial-gradient(90% 38% at 50% 108%,rgba(255,43,214,.42),rgba(255,43,214,0) 70%),radial-gradient(60% 32% at 86% -4%,rgba(37,232,255,.26),rgba(37,232,255,0) 70%),radial-gradient(120% 70% at 50% 30%,#3d1788 0%,#1b0a42 45%,#07021a 100%);
  --uRay:rgba(255,90,225,.08);
  --uIn:rgba(5,1,15,.58);--uA1:#ff5fe0;--uA2:#a01fd0;--uAt:#fff;--uAs:0 0 8px #ff2bd6,0 1.5px 0 var(--ink);--uSub:#dccdff;--uHl:#7a1fd0;--uHlB:#e6d8ff;--uCt:#5a4a9a;--uTrk:#07021a;
  --uC4:inset 0 0 0 1.5px rgba(255,43,214,.5),inset 0 -4px 0 rgba(90,40,180,.18),0 4px 0 var(--ink),0 0 14px rgba(255,43,214,.32);--uC3:inset 0 0 0 1.5px rgba(255,43,214,.5),inset 0 -3px 0 rgba(90,40,180,.18),0 3px 0 var(--ink),0 0 12px rgba(255,43,214,.3);
  --uC4h:inset 0 0 0 1.5px rgba(37,232,255,.8),inset 0 -4px 0 rgba(90,40,180,.18),0 7px 0 var(--ink),0 0 20px rgba(37,232,255,.5);
  --uG1:#0e5a4c;--uG2:#062a28;--uM1:#9a6bff;--uM2:#3d1fa0;--uT1:#ff5fe0;--uT2:#a01fd0}
html.uiT-neon{background-color:#090316}
${pal('neon')}
.uiT-neon :is(.panel,.sndCard){border-color:#ff5fe0;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,0) 26%),linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 42%,var(--pn3) 100%);
  outline:1.5px solid rgba(37,232,255,.75);outline-offset:-10px;
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35),inset 0 0 30px rgba(37,232,255,.14),0 0 0 1.5px #5a0a52,0 0 20px 3px rgba(255,43,214,.6),0 30px 60px rgba(0,0,0,.6)}
.uiT-neon .sndCard::after{border-color:#ff5fe0}
.uiT-neon .ribbon{border-color:var(--top);background:linear-gradient(180deg,var(--bot),#14062e);background:linear-gradient(180deg,color-mix(in srgb,var(--top) 60%,#1a0838),color-mix(in srgb,var(--bot) 55%,#0c0520));
  text-shadow:0 0 10px var(--top),0 2px 0 var(--ink),1.5px 0 0 var(--ink),-1.5px 0 0 var(--ink),0 -1.5px 0 var(--ink);
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4),inset 0 -8px 12px -6px var(--top),0 0 16px var(--bot),0 5px 0 var(--ink)}
.uiT-neon .ribbon::before,.uiT-neon .ribbon::after{border-color:var(--top)}
.uiT-neon ${BTN}{border-color:var(--top);background:linear-gradient(180deg,var(--bot),#14062e);background:${NEONFILL}}
.uiT-neon :is(.cb,.pw,.pwIcon,.buy,.tileBtn,.lkOpt)::before{left:12%;right:12%;top:5px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.9),rgba(255,255,255,0))}
.uiT-neon .rb::before{top:6px;height:2px;left:28%;right:28%;border-radius:2px;background:rgba(255,255,255,.8)}
.uiT-neon :is(.cb,.tileBtn,.lkOpt,.pw){text-shadow:0 0 9px var(--top),0 2px 0 var(--ink),1.5px 0 0 var(--ink),-1.5px 0 0 var(--ink),0 -1.5px 0 var(--ink)}
.uiT-neon :is(.chip,.top3){border-color:#25e8ff;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,0) 40%),linear-gradient(180deg,var(--ch1),var(--ch2))}
.uiT-neon .chip{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3),inset 0 0 16px rgba(37,232,255,.2),0 0 0 1.5px #0a4a5a,0 0 14px rgba(37,232,255,.55),0 4px 0 var(--ink)}
.uiT-neon .coins{border-color:#25e8ff;box-shadow:inset 0 0 8px rgba(37,232,255,.3),0 0 10px rgba(37,232,255,.45),0 3px 0 var(--ink)}
.uiT-neon .nextBox{border-color:#25e8ff;background:radial-gradient(circle at 40% 30%,#4a2a92,#150730 72%);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3),inset 0 0 14px rgba(37,232,255,.35),0 0 14px rgba(37,232,255,.6),0 4px 0 var(--ink)}
.uiT-neon .nextBox.blind::after{color:#25e8ff;text-shadow:0 0 10px #25e8ff}
.uiT-neon :is(.item,.rRow:not(.me):not(.dark),.cosCard,.cosPack,.cosSlotRow,.achRow:not(.t6),.stat,.dCard,.lkMe){background:linear-gradient(180deg,#fcf8ff,#e6d9ff)}
.uiT-neon .tab.on,.uiT-neon .cosChip.on{border-color:#ffb6f3;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45),0 0 12px rgba(255,43,214,.75),0 2px 0 var(--ink)}
.uiT-neon .achBar{background:#e3d6ff}
.uiT-neon .crBar i,.uiT-neon .sl .fi{background:linear-gradient(90deg,#ff2bd6,#25e8ff);box-shadow:0 0 8px #ff2bd6}
.uiT-neon .sl .kn{background:radial-gradient(circle at 40% 32%,#fff,#e9dcff 58%,#b79bff);box-shadow:0 0 10px #25e8ff,0 3px 0 var(--ink)}
.uiT-neon .medal:not(.m1,.m2,.m3){box-shadow:0 2px 0 var(--ink),0 0 8px rgba(154,107,255,.7)}
.uiT-neon #toast,.uiT-neon .uiToast{background:linear-gradient(180deg,#fcf8ff,#e6d9ff);box-shadow:inset 0 0 0 1.5px rgba(37,232,255,.7),0 0 18px rgba(37,232,255,.6),0 4px 0 var(--ink)}
.uiT-neon .bg .a{background:radial-gradient(36% 26% at 16% 20%,rgba(255,43,214,.3),transparent 70%),radial-gradient(40% 30% at 88% 28%,rgba(37,232,255,.24),transparent 70%)}
.uiT-neon .bg .b{background:radial-gradient(52% 36% at 50% 102%,rgba(140,60,255,.42),transparent 70%)}
`;
  btnShadow('neon', 'inset 0 0 0 1px rgba(255,255,255,.32),inset 0 -12px 14px -9px var(--top),0 var(--d) 0 var(--ink),0 0 14px var(--bot),0 calc(var(--d) + 6px) 14px rgba(0,0,0,.5)');

  /* =====================================================================
     GOLD UND LUXUS – Schwarz und Burgund, Goldkanten, Marmor-Karten, Serifen-Bänder
     ===================================================================== */
  const DK = '#1f0d04';
  css += `
.uiT-gold{--ink:${DK};--cream:#fbf6ea;--gold:#ffd766;--pn1:#7a1f35;--pn2:#4f1224;--pn3:#22060e;--ch1:#6a1a2e;--ch2:#2e0812;--co1:#3a0d1a;--co2:#16040a;--scrim:rgba(16,3,7,.76);
  --bg1:#16040a;--bg2:#3a0d1c;--bg3:#0c0205;
  --uStage:repeating-linear-gradient(45deg,rgba(255,215,120,.045) 0 1px,rgba(255,215,120,0) 1px 24px),repeating-linear-gradient(-45deg,rgba(255,215,120,.045) 0 1px,rgba(255,215,120,0) 1px 24px),radial-gradient(130% 75% at 50% 32%,#8f2643 0%,#4a1024 42%,#12040a 100%);
  --uRay:rgba(255,215,120,.075);
  --uIn:rgba(10,2,5,.5);--uA1:#fff1a8;--uA2:#d99a1a;--uAt:#3a2206;--uAs:0 1px 0 rgba(255,246,200,.75);--uSub:#f4e2c6;--uHl:#7a1f35;--uHlB:#f1e2c2;--uCt:#6b5a3a;--uTrk:#16040a;
  --uC4:inset 0 0 0 1.5px rgba(201,152,42,.9),inset 0 -4px 0 1.5px rgba(120,80,20,.14),0 4px 0 var(--ink);--uC3:inset 0 0 0 1.5px rgba(201,152,42,.9),inset 0 -3px 0 1.5px rgba(120,80,20,.14),0 3px 0 var(--ink);
  --uC4h:inset 0 0 0 1.5px rgba(201,152,42,.9),inset 0 -4px 0 1.5px rgba(120,80,20,.14),0 7px 0 var(--ink),0 16px 24px rgba(0,0,0,.35);
  --uG1:#1c6a4c;--uG2:#082a1e;--uM1:#b03a58;--uM2:#5a1226;--uT1:#a8324e;--uT2:#6a1a2e}
html.uiT-gold{background-color:#16040a}
${pal('gold')}
.uiT-gold :is(.panel,.sndCard){border-color:transparent;
  background:repeating-linear-gradient(45deg,rgba(255,215,120,.04) 0 1px,rgba(255,215,120,0) 1px 22px) padding-box,repeating-linear-gradient(-45deg,rgba(255,215,120,.04) 0 1px,rgba(255,215,120,0) 1px 22px) padding-box,linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 42%,var(--pn3) 100%) padding-box,${GOLDB} border-box;
  box-shadow:inset 0 0 0 1.5px #2a1206,inset 0 0 0 3px rgba(240,190,70,.75),inset 0 0 0 4.5px rgba(42,18,6,.5),0 0 0 1.5px ${DK},0 8px 0 1.5px ${DK},0 30px 60px rgba(0,0,0,.6)}
.uiT-gold .panel{background:${decoCorner(0)} 9px 9px/30px 30px no-repeat padding-box,${decoCorner(90)} calc(100% - 9px) 9px/30px 30px no-repeat padding-box,repeating-linear-gradient(45deg,rgba(255,215,120,.04) 0 1px,rgba(255,215,120,0) 1px 22px) padding-box,repeating-linear-gradient(-45deg,rgba(255,215,120,.04) 0 1px,rgba(255,215,120,0) 1px 22px) padding-box,linear-gradient(180deg,var(--pn1) 0%,var(--pn2) 42%,var(--pn3) 100%) padding-box,${GOLDB} border-box}
.uiT-gold .sndCard::after{background:#e9b52f;border-color:${DK}}.uiT-gold .sndCard.up::after{background:#c9982a}
.uiT-gold .ribbon{font-family:Georgia,"Times New Roman",serif;font-size:25px;line-height:33px;letter-spacing:.07em;color:#3a2206;text-shadow:0 1px 0 rgba(255,248,210,.85);border-color:#5a3600;
  background:linear-gradient(180deg,#fff6c4 0%,#f3c84a 36%,#c88c10 52%,#e9b52f 72%,#fff1a8 100%);box-shadow:inset 0 0 0 1.5px rgba(255,250,220,.8),inset 0 -3px 0 1.5px rgba(120,70,0,.25),0 5px 0 ${DK}}
.uiT-gold .ribbon.long{font-size:clamp(15px,5vw,21px);line-height:calc(clamp(18px,6vw,26px) * 1.1)}.pc.uiT-gold .linkPanel .ribbon.long{font-size:23px;line-height:30.8px}
.uiT-gold .ribbon::before,.uiT-gold .ribbon::after{background:#b07a10;border-color:#5a3600;filter:brightness(.8)}
.uiT-gold ${BTN}{border-color:transparent;background:linear-gradient(180deg,var(--top),var(--bot)) padding-box,${GOLDB} border-box}
.uiT-gold .cosFoot.price{border-color:#8a5a00}
.uiT-gold :is(.cb,.pw,.pwIcon,.buy,.tileBtn,.lkOpt)::before{height:34%;background:linear-gradient(rgba(255,255,255,.5),rgba(255,255,255,.04))}
.uiT-gold :is(.chip,.top3){border-color:transparent;background:linear-gradient(180deg,var(--ch1),var(--ch2)) padding-box,${GOLDB} border-box}
.uiT-gold .chip{box-shadow:inset 0 0 0 1.5px rgba(31,13,4,.75),inset 0 3px 0 1.5px rgba(255,255,255,.14),0 0 0 1.5px ${DK},0 4px 0 1.5px ${DK},0 10px 18px rgba(0,0,0,.4)}
.uiT-gold .coins{border-color:#c9982a;box-shadow:inset 0 0 0 1.5px rgba(31,13,4,.8),inset 0 -3px 0 1.5px rgba(0,0,0,.3),0 0 0 1.5px ${DK},0 3px 0 1.5px ${DK}}
.uiT-gold .nextBox{border-color:transparent;background:radial-gradient(circle at 40% 30%,#fff,#fbf0d6 55%,#e3c486) padding-box,${GOLDB} border-box;box-shadow:inset 0 0 0 1.5px rgba(31,13,4,.6),inset 0 -5px 0 1.5px rgba(140,90,20,.22),0 0 0 1.5px ${DK},0 4px 0 1.5px ${DK},0 10px 18px rgba(0,0,0,.4)}
.uiT-gold .nextBox.blind::after{color:#a8324e}
.uiT-gold :is(.item,.rRow:not(.me):not(.dark),.cosCard,.cosPack,.cosSlotRow,.achRow:not(.t6),.stat,.dCard,.lkMe){background:${MARBLE} 0 0/220px 150px,var(--cream)}
.uiT-gold .tab.on,.uiT-gold .cosChip.on{border-color:#5a3600;box-shadow:inset 0 0 0 1px rgba(255,250,220,.8),0 2px 0 ${DK}}
.uiT-gold .achBar{background:#efe4cc}
.uiT-gold .achBar i{background-image:linear-gradient(180deg,rgba(255,255,255,.55) 0 30%,rgba(255,255,255,0) 30%),linear-gradient(180deg,var(--a1),var(--a2))}
.uiT-gold .crBar i,.uiT-gold .sl .fi{background:linear-gradient(180deg,#fff3b0,#f0b400 50%,#c88c10)}
.uiT-gold .sl .kn{background:radial-gradient(circle at 40% 32%,#fff,#fbf0d6 58%,#e3c486);border-color:#8a5a00;box-shadow:0 0 0 1.5px ${DK},0 3px 0 1.5px ${DK}}
.uiT-gold #toast,.uiT-gold .uiToast{background:${MARBLE} 0 0/220px 150px,var(--cream);box-shadow:inset 0 0 0 1.5px rgba(201,152,42,.9),0 4px 0 var(--ink),0 14px 30px rgba(0,0,0,.45)}
.uiT-gold .bg .a{background:radial-gradient(36% 26% at 16% 20%,rgba(200,40,80,.3),transparent 70%),radial-gradient(40% 30% at 88% 28%,rgba(255,200,90,.16),transparent 70%)}
.uiT-gold .bg .b{background:radial-gradient(52% 36% at 50% 102%,rgba(150,30,60,.42),transparent 70%),radial-gradient(30% 22% at 74% 70%,rgba(255,210,63,.12),transparent 70%)}
`;
  btnShadow('gold', 'inset 0 0 0 1.5px rgba(31,13,4,.6),inset 0 -5px 0 1.5px rgba(0,0,0,.22),0 0 0 1.5px ' + DK + ',0 var(--d) 0 1.5px ' + DK + ',0 calc(var(--d) + 8px) 18px rgba(0,0,0,.45)');

  /* ---- Vorschaubild: Mini-Oberfläche (Bühne, Tafel mit Band, Karte, zwei Knöpfe). In der Shop-Karte füllt sie die Fläche. ---- */
  css += `
.uiTh{position:relative;box-sizing:border-box;width:64px;height:64px;border-radius:12px;overflow:hidden;background:var(--uStage);border:2.5px solid var(--ink)}
:is(.cosThumb,.crThumb,.cosMini)>.cthumb.uiTh{transform:none;width:100%;height:100%;border:0;border-radius:0}
.cosMini>.cthumb.uiTh i{border-width:1.5px}.cosMini>.cthumb.uiTh .tr{min-height:8px}
.uiTh i{position:absolute;display:block;box-sizing:border-box}
.uiTh .tp{left:11%;right:11%;top:25%;bottom:10%;border-radius:10px;background:linear-gradient(180deg,var(--pn1),var(--pn3));border:2.5px solid var(--ink);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),0 3px 0 var(--ink)}
.uiTh .tr{left:50%;top:12%;width:48%;height:19%;min-height:11px;transform:translateX(-50%);border-radius:6px;background:linear-gradient(180deg,var(--top),var(--bot));border:2px solid var(--ink);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),0 2px 0 var(--ink)}
.uiTh .tc{left:19%;right:19%;top:43%;height:16%;border-radius:5px;background:var(--cream);border:2px solid var(--ink)}
.uiTh .tc::before{content:"";position:absolute;left:8%;top:28%;bottom:28%;width:46%;border-radius:3px;background:var(--ink);opacity:.75}
.uiTh .tb{bottom:18%;height:19%;border-radius:6px;background:linear-gradient(180deg,var(--top),var(--bot));border:2px solid var(--ink);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.55),0 2px 0 var(--ink)}
.uiTh .tb.c-green{left:19%;width:36%}.uiTh .tb.c-blue{right:19%;width:22%}
.uiTh.uiT-zucker .tp{border-radius:14px;background:${DRIP} 50% 0/40px 11px repeat-x,linear-gradient(180deg,var(--pn1),var(--pn3))}.uiTh.uiT-zucker :is(.tr,.tb){border-radius:9px}.uiTh.uiT-zucker .tc{border-radius:7px}
.uiTh.uiT-retro i{border-radius:0}.uiTh.uiT-retro .tp{border-color:#39ff6a;background:${SCAN},linear-gradient(180deg,var(--pn1),var(--pn3));box-shadow:inset 0 0 0 1.5px ${BL},${px(2, BL)}}
.uiTh.uiT-retro :is(.tr,.tb){background:linear-gradient(180deg,var(--top) 0 55%,var(--bot) 55%);box-shadow:0 2px 0 ${BL}}
.uiTh.uiT-neon .tp{border-color:#ff5fe0;box-shadow:inset 0 0 8px rgba(37,232,255,.35),0 0 9px rgba(255,43,214,.9)}
.uiTh.uiT-neon :is(.tr,.tb){border-color:var(--top);background:linear-gradient(180deg,var(--bot),#14062e);background:${NEONFILL};box-shadow:0 0 7px var(--bot)}
.uiTh.uiT-neon .tc{box-shadow:0 0 6px rgba(255,43,214,.7)}
.uiTh.uiT-gold .tp{border-color:transparent;background:linear-gradient(180deg,var(--pn1),var(--pn3)) padding-box,${GOLDB} border-box;box-shadow:inset 0 0 0 1px ${DK},0 0 0 1px ${DK},0 3px 0 1px ${DK}}
.uiTh.uiT-gold .tr{background:linear-gradient(180deg,#fff6c4,#f3c84a 40%,#c88c10 60%,#fff1a8);border-color:#5a3600}
.uiTh.uiT-gold .tb{border-color:transparent;background:linear-gradient(180deg,var(--top),var(--bot)) padding-box,${GOLDB} border-box;box-shadow:0 0 0 1px ${DK},0 2px 0 1px ${DK}}
.uiTh.uiT-gold .tc{border-color:#8a5a00}
`;
  /* ---- Große Vorschau: Beispiel-Oberfläche auf der Menü-Bühne des Themes ---- */
  css += `
.uiStage{width:100%;max-width:348px;margin:0 auto 6px;padding:30px 12px 14px;border-radius:20px;background:var(--uStage);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink)}
.uiStage .panel.mini{width:100%;max-height:none;margin:0;padding:32px 12px 14px;transform:none;opacity:1;display:flex;flex-direction:column;gap:10px}
.uiStage .panel.mini>*{transform:none!important;opacity:1!important}.uiStage .ribbon{top:-24px;transform:none;padding:5px 18px 7px}
.uiStage .ribbon:not(#x){font-size:20px;line-height:1.1}
.uiStage .psub{margin:0;font-size:14px}.uiRow{display:flex;justify-content:center;align-items:center;gap:12px}
.uiChip{display:inline-flex;flex-direction:column;align-items:center;padding:3px 12px 5px}.uiChip b{font-size:18px;text-shadow:var(--ts-s)}.uiChip small{font-size:11px;color:var(--gold)}
.uiStage .coins{height:34px;font-size:17px;margin-left:16px}.uiStage .coins>.ci{width:38px;height:38px;margin-top:-19px;left:-16px}
.uiStage .tabs{margin:0}.uiStage .tab{height:30px;font-size:13.5px}
.uiStage .item{grid-template-columns:44px minmax(0,1fr) auto;gap:9px;padding:8px}.uiStage .pwIcon{width:44px;height:44px;border-radius:14px}.uiStage .pwIcon svg{width:24px;height:24px}
.uiStage .info b{font-size:16px}.uiStage .info span{font-size:12px;margin-top:1px}.uiStage .buy{min-height:36px;font-size:15px}.uiStage .buy .ci{width:20px;height:20px}
.uiStage .achBar{margin:0}.uiBtns{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:9px;padding-bottom:4px}.uiBtns .cb{min-height:42px;font-size:15px;padding:0 6px 3px;margin:0!important}
.uiToast{width:max-content;max-width:100%;margin:14px auto 0;padding:7px 16px 9px;border-radius:22px;font-size:15px;font-weight:700;color:var(--ink);background:var(--cream);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink)}
`;
  const apply = key => { const h = document.documentElement; K.forEach(k => h.classList.remove('uiT-' + k)); if (key) h.classList.add('uiT-' + key); };
  return {
    apply(it) { document.documentElement.classList.remove('cosUi'); apply(it.theme); },
    off() { apply(null); },
    thumb(it) {
      const d = document.createElement('div'); d.className = 'cthumb uiTh uiT-' + it.theme;
      d.innerHTML = '<i class="tp"></i><i class="tr c-orange"></i><i class="tc"></i><i class="tb c-green"></i><i class="tb c-blue"></i>';
      return d;
    },
    /* Vorschau: Beispiel-Oberfläche im Theme (Container-Klasse, echtes UI bleibt) */
    stage(box, it) {
      const w = document.createElement('div'); w.className = 'uiStage uiT-' + it.theme;
      w.innerHTML = '<div class="panel mini"><div class="ribbon c-orange">Beispiel</div>' +
        '<div class="uiRow"><span class="coins"><svg class="ci"><use href="#coin"/></svg><b>1.250</b></span><span class="chip uiChip"><b>2.945</b><small>Punkte</small></span></div>' +
        '<div class="item"><div class="pwIcon c-blue"><svg><use href="#ic-swap"/></svg></div><div class="info"><b>Tauschen</b><span>So sehen Karten aus.</span></div><span class="buy"><svg class="ci"><use href="#coin"/></svg><span>25</span></span></div>' +
        '<div class="uiBtns"><span class="cb small c-green">Weiter</span><span class="cb small c-orange">Neu</span><span class="cb small c-blue">Zurück</span></div>' +
        '<div class="tabs"><span class="tab on" style="display:grid;place-items:center">Power-ups</span><span class="tab" style="display:grid;place-items:center">Juwelen</span><span class="tab" style="display:grid;place-items:center">Cosmetics</span></div>' +
        '<div class="achBar t3"><i style="width:62%"></i><span>62 / 100</span></div>' +
        '<div class="rRow"><i class="medal">4</i><span class="nm"><b></b><small>Bestenliste</small></span><span class="sc">12.345</span></div></div>' +
        '<div class="uiToast">Gekauft: Beispiel</div>';
      w.querySelector('.rRow b').textContent = 'Du';
      box.appendChild(w);
      return 'replace';
    },
    css
  };
});
