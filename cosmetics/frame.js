/* Cosmetics Welle 1 – Rahmen (Slot frame).
   CSS an .fr-<itemId> (Listenzeile mit .cosFr): die 3 px breite Kontur der Zeile wird zum Rahmen – eingefärbt oder als
   Verlauf/Metall (Hintergrund auf der border-box, Zeilenfläche bleibt über --frA/--frB erhalten) – dazu feine Linien innen und
   außen per box-shadow. Nichts davon ändert Zeilenhöhe oder Aufbau. Zwei Ebenen ohne Klicks:
     ::before = Eckzierden (Inline-SVG, eine Hauptzierde oben links, eine unten rechts, kleine Akzente an den anderen Ecken)
     ::after  = nur an sichtbaren Zeilen (.cosVis): Schein-Puls (Deckkraft) bzw. die bewegte Kontur als eigener, innen
                ausgestanzter Ring – die Zeile selbst wird beim Animieren nicht neu gezeichnet
   Der Rahmen reicht höchstens 3 px über die Zeile hinaus, damit sich Nachbarzeilen (8 px Abstand) nicht ins Gehege kommen.
   Rarität: Gewöhnlich = farbige Kontur + Zierde · Selten = Verlaufskontur + zweite Linie · Episch = Schein mit Puls ·
   Legendär = Metall/Sternenband mit Glanzlauf · Mythisch = wandernder Regenbogen. Animation nur an sichtbaren Zeilen (.cosVis),
   nicht bei prefers-reduced-motion. */
CosMods.def('frame', function (X) {
  'use strict';
  const svg = (body, vb) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || '0 0 24 24') + '">' + body + '</svg>') + '")';
  /* Pixelbild aus Zeichenzeilen (X = Pixel), mit dunklem Versatz als Kontur */
  const pix = (rows, col, dark) => {
    const u = 3, ox = (24 - rows[0].length * u) / 2, oy = (24 - rows.length * u) / 2; let a = '', b = '';
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') { const rx = ox + x * u, ry = oy + y * u; b += '<rect x="' + (rx - 1) + '" y="' + (ry - 1) + '" width="' + (u + 2) + '" height="' + (u + 2) + '"/>'; a += '<rect x="' + rx + '" y="' + ry + '" width="' + u + '" height="' + u + '"' + (r[x] === 'o' ? ' fill="#fff"' : '') + '/>'; } });
    return svg('<g fill="' + dark + '">' + b + '</g><g fill="' + col + '">' + a + '</g>');
  };
  const rot = (deg, body) => '<g transform="rotate(' + deg + ' 12 12)">' + body + '</g>';
  const TUBE = '<path d="M5 19V10a5 5 0 0 1 5-5h9" fill="none" stroke-linecap="round" stroke="#0a5f70" stroke-width="5.4"/><path d="M5 19V10a5 5 0 0 1 5-5h9" fill="none" stroke-linecap="round" stroke="#25e8ff" stroke-width="3"/><path d="M5 19V10a5 5 0 0 1 5-5h9" fill="none" stroke-linecap="round" stroke="#eaffff" stroke-width="1"/>';
  const SPARK = c => '<path d="M12 2c.8 5.4 2.8 8.2 9 10-6.2 1.8-8.2 4.6-9 10-.8-5.4-2.8-8.2-9-10 6.2-1.8 8.2-4.6 9-10z" fill="' + c + '"/>';
  const CURL = '<path d="M4 20V9a5 5 0 0 1 5-5h11" fill="none" stroke="#5a3600" stroke-width="4.6" stroke-linecap="round"/><path d="M4 20V9a5 5 0 0 1 5-5h11" fill="none" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round"/><circle cx="9.5" cy="9.5" r="2.6" fill="#fff3b0" stroke="#5a3600" stroke-width="1.2"/>';
  const PRISM = '<defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5c7c"/><stop offset=".3" stop-color="#ffe66d"/><stop offset=".55" stop-color="#6bff95"/><stop offset=".75" stop-color="#4dd2ff"/><stop offset="1" stop-color="#a77bff"/></linearGradient></defs>' +
    '<path d="M12 1.5l8.5 10.5-8.5 10.5-8.5-10.5z" fill="url(#r)" stroke="#1b0f4a" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 1.5l8.5 10.5-8.5 10.5-8.5-10.5z" fill="url(#r)" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 1.5v21M3.5 12h17" stroke="rgba(255,255,255,.75)" stroke-width=".9"/><path d="M12 4.5l-5.3 7 5.3-2.6z" fill="rgba(255,255,255,.7)"/>';
  const ORN = {
    bonbon: svg(rot(-32, '<path d="M1.5 7.5l5 2.7v3.6l-5 2.7z" fill="#7fe0c4" stroke="#1f7a66" stroke-width="1.2" stroke-linejoin="round"/><path d="M22.5 7.5l-5 2.7v3.6l5 2.7z" fill="#7fe0c4" stroke="#1f7a66" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="12" cy="12" rx="6.4" ry="5.2" fill="#ff7ab8" stroke="#8a2468" stroke-width="1.4"/><path d="M8.2 13.6c1.2-3.6 5.4-4.8 7.6-2.6" fill="none" stroke="#ffd3e6" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="9.6" cy="9.7" rx="1.9" ry="1" fill="#fff" opacity=".9" transform="rotate(-20 9.6 9.7)"/>')),
    sprinkle: svg('<g stroke="#5b2356" stroke-width=".9"><rect x="2" y="9" width="10.5" height="4" rx="2" fill="#ff7ab8" transform="rotate(-32 7 11)"/><rect x="11.5" y="3.5" width="10.5" height="4" rx="2" fill="#7fe0c4" transform="rotate(38 16.5 5.5)"/><rect x="10" y="15.5" width="10.5" height="4" rx="2" fill="#ffd96e" transform="rotate(8 15 17.5)"/></g><circle cx="5" cy="19" r="1.7" fill="#fff" stroke="#5b2356" stroke-width=".8"/>'),
    pxStar: pix(['...X...', '...X...', 'XXXoXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'], '#ffd23f', '#0b0b1e'),
    pxHeart: pix(['.XX.XX.', 'XoXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], '#ff4d5e', '#0b0b1e'),
    flake: svg('<g fill="none" stroke-linecap="round"><g stroke="#2a72aa" stroke-width="4.2"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/></g><g stroke="#ffffff" stroke-width="2.1"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M12 6.2L9.8 4M12 6.2L14.2 4M12 17.8L9.8 20M12 17.8l2.2 2.2" stroke-width="1.5"/></g></g><circle cx="12" cy="12" r="2.6" fill="#bfeaff" stroke="#2a72aa" stroke-width="1.1"/>'),
    shard: svg('<g stroke="#2a72aa" stroke-width="1.2" stroke-linejoin="round"><path d="M5.5 22L2 13.5 6 7l4 6.5z" fill="#a9dcf7"/><path d="M13 22L10.5 9.5 14.5 2l4 7.5z" fill="#e6f7ff"/><path d="M19 22l-1.5-7 3-4 2.5 5z" fill="#8fcdf0"/></g><path d="M14.5 2v20M6 7v15" stroke="#fff" stroke-width=".9" opacity=".85"/>'),
    leaf: svg('<path d="M3 21C2 10 9 2.5 21.5 2.5 22 14 14.5 22 3 21z" fill="#3fae3a" stroke="#174d12" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.5 19.5L18 6M8 16V10.5M11.5 12.5V7M8.5 15.5h5.5M12 12h5" fill="none" stroke="#174d12" stroke-width="1.2" stroke-linecap="round"/><path d="M6 12c1-3.5 4-6.5 8-7.5" fill="none" stroke="#b9f28c" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>'),
    bloom: svg(rot(180, '<path d="M2 20C2 12 7 7 15 7c0 8-5 13-13 13z" fill="#2f9a35" stroke="#174d12" stroke-width="1.3"/><path d="M3 19L12.5 9.5" stroke="#174d12" stroke-width="1.1"/>') + '<g fill="#ff5a4d" stroke="#8a1a14" stroke-width=".9"><circle cx="8" cy="4.8" r="3"/><circle cx="12.3" cy="8" r="3"/><circle cx="10.7" cy="13" r="3"/><circle cx="5.3" cy="13" r="3"/><circle cx="3.7" cy="8" r="3"/></g><circle cx="8" cy="9.4" r="2.4" fill="#ffd23f" stroke="#8a5a00" stroke-width=".8"/>'),
    bubbles: svg('<g fill="rgba(190,245,255,.55)" stroke="#0b5f8a" stroke-width="1.3"><circle cx="9" cy="9.5" r="6.5"/><circle cx="19" cy="17" r="3.6"/><circle cx="19.5" cy="5" r="2.3"/></g><path d="M5.5 8a4 4 0 0 1 3-3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="17.8" cy="15.8" r=".9" fill="#fff"/>'),
    coral: svg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#7a1634" stroke-width="5.4"><path d="M12 22V11M12 16L6.5 10.5V5.5M12 13.5l5.5-6V3.5M6.5 10.5L3 9M17.5 7.5L21 9"/></g><g stroke="#ff7a9a" stroke-width="3"><path d="M12 22V11M12 16L6.5 10.5V5.5M12 13.5l5.5-6V3.5M6.5 10.5L3 9M17.5 7.5L21 9"/></g><g stroke="#ffc2d0" stroke-width="1"><path d="M11.3 21V12M6 9.8V6M17 7V4"/></g></g>'),
    blossom: svg('<g fill="#ffd3e2" stroke="#b02a5c" stroke-width="1"><ellipse cx="12" cy="5.5" rx="3.7" ry="4.7"/><ellipse cx="18.2" cy="10" rx="3.7" ry="4.7" transform="rotate(72 18.2 10)"/><ellipse cx="15.8" cy="17.3" rx="3.7" ry="4.7" transform="rotate(144 15.8 17.3)"/><ellipse cx="8.2" cy="17.3" rx="3.7" ry="4.7" transform="rotate(216 8.2 17.3)"/><ellipse cx="5.8" cy="10" rx="3.7" ry="4.7" transform="rotate(288 5.8 10)"/></g><circle cx="12" cy="12" r="2.7" fill="#d8336a"/><g fill="#ffe680"><circle cx="12" cy="9.8" r=".8"/><circle cx="14" cy="11.4" r=".8"/><circle cx="13.3" cy="13.8" r=".8"/><circle cx="10.7" cy="13.8" r=".8"/><circle cx="10" cy="11.4" r=".8"/></g>'),
    twig: svg('<path d="M23 21C16 20 9 16 2 6" fill="none" stroke="#3a2428" stroke-width="2.6" stroke-linecap="round"/><path d="M12 15.5l-1-6M17.5 19l3.5-4" fill="none" stroke="#3a2428" stroke-width="1.7" stroke-linecap="round"/><g fill="#ffd3e2" stroke="#b02a5c" stroke-width=".8"><circle cx="10.8" cy="5.5" r="2.3"/><circle cx="13.6" cy="7.6" r="2.3"/><circle cx="12.6" cy="10.8" r="2.3"/><circle cx="9.2" cy="10.8" r="2.3"/><circle cx="8.2" cy="7.6" r="2.3"/></g><circle cx="10.9" cy="8.5" r="1.6" fill="#d8336a"/><ellipse cx="21.5" cy="13.8" rx="1.9" ry="2.6" fill="#ff9fc0" stroke="#b02a5c" stroke-width=".8" transform="rotate(35 21.5 13.8)"/>'),
    bat: svg('<path d="M12 8.5c1.2 0 2.200.6 2.8 1.5C16.5 7.5 19.5 6 23 7c-1 1.7-1 3.7-1.5 6-1.3-1.2-2.8-1.2-3.8 0-.7-1.3-1.9-1.5-2.9-.5-.6 1.6-1.5 2.8-2.8 3.5-1.3-.7-2.2-1.9-2.8-3.5-1-1-2.2-.8-2.900.5-1-1.2-2.5-1.2-3.8 0C2 10.7 2 8.7 1 7c3.5-1 6.500.5 8.2 3 .6-.9 1.6-1.5 2.8-1.5z" fill="#3a2266" stroke="#170a2c" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 8.7L9.3 6l2 1.6M14 8.7l.7-2.7-2 1.6" fill="#3a2266" stroke="#170a2c" stroke-width="1" stroke-linejoin="round"/><circle cx="10.7" cy="11.4" r="1" fill="#ff9a2e"/><circle cx="13.3" cy="11.4" r="1" fill="#ff9a2e"/>'),
    pumpkin: svg('<path d="M12 7.5c1-2.5 2-3.5 4-4" fill="none" stroke="#2f6a1f" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="12" cy="14.5" rx="9.5" ry="7.5" fill="#ff8a1c" stroke="#7a3200" stroke-width="1.4"/><path d="M12 7.2c-2.6 2-2.6 12.6 0 14.6 2.6-2 2.6-12.6 0-14.6zM7.2 8.6c-2.3 3-2.3 9 0 12M16.8 8.6c2.3 3 2.3 9 0 12" fill="none" stroke="#c85a00" stroke-width="1.1"/><path d="M6.8 12.5l2.8 1.3-2.8 1zM17.2 12.5l-2.8 1.3 2.8 1zM7.5 17.2l2 1 1.2-1.1 1.3 1.2 1.3-1.2 1.2 1.1 2-1c-1.5 2.3-7.5 2.3-9 0z" fill="#3a1400"/>'),
    tubeTR: svg(rot(90, TUBE)), tubeBL: svg(rot(270, TUBE)),
    flame: svg('<path d="M12 1.5c2.3 4.2 6.8 6.3 6.8 11.8a6.8 6.8 0 0 1-13.6 0c0-3.2 2.1-4.3 3.2-7.5 1 2.2 1.1 3.3 3.1 4.3-1-3.2-1-5.400.5-8.6z" fill="#ff6a1a" stroke="#5a0e04" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.5c1.2 2.4 3.6 3.6 3.6 6a3.6 3.6 0 0 1-7.2 0c0-1.8 1.2-3 3.6-6z" fill="#ffd23f"/><path d="M12 14c.7 1.1 1.6 1.7 1.6 2.8a1.6 1.6 0 0 1-3.2 0c0-.9.7-1.5 1.6-2.8z" fill="#fff6c8"/>'),
    ember: svg('<g stroke="#5a0e04" stroke-width="1.2" stroke-linejoin="round"><path d="M3 20l3.5-8 6 2.5 2 6.5z" fill="#3a140c"/><path d="M12 21l2.5-9 5.5 1.5 2 7.5z" fill="#2a0e08"/></g><path d="M6.5 12.5l1.5 4 4.5-1M14.5 12.5l1 5 4-1.5" fill="none" stroke="#ff7a1a" stroke-width="1.3" stroke-linecap="round"/><g fill="#ffb02e"><path d="M8 3l1.2 2.6L12 6.8 9.2 8 8 10.6 6.8 8 4 6.8l2.8-1.2z"/><circle cx="16.5" cy="5.5" r="1.5"/><circle cx="20" cy="9.5" r="1"/></g>'),
    planet: svg('<ellipse cx="12" cy="12" rx="11" ry="3.6" fill="none" stroke="#0a0628" stroke-width="3.4" transform="rotate(-22 12 12)"/><circle cx="12" cy="12" r="6.6" fill="#ffb86a" stroke="#0a0628" stroke-width="1.4"/><path d="M6.3 10.2c3.2 1.4 8 .9 11.2-1.2M6.5 14.3c3.3 1 7.800.5 10.9-1.3" fill="none" stroke="#d8742e" stroke-width="1.3"/><path d="M8 8.8a4.6 4.6 0 0 1 3.2-2.5" fill="none" stroke="#fff2d0" stroke-width="1.2" stroke-linecap="round"/><path d="M1.8 16.1a11 3.6 -22 0 0 20.4-8.2" fill="none" stroke="#c9d4ff" stroke-width="1.8"/>'),
    stars: svg('<g stroke="#0a0628" stroke-width="1.1" stroke-linejoin="round"><path d="M10 3c.7 4.3 2.3 6.3 7 7.5-4.7 1.2-6.3 3.2-7 7.5-.7-4.3-2.3-6.3-7-7.5 4.7-1.2 6.3-3.2 7-7.5z" fill="#ffe680"/><path d="M19 13.5c.4 2.3 1.2 3.3 3.5 4-2.300.7-3.1 1.7-3.5 4-.4-2.3-1.2-3.3-3.5-4 2.3-.7 3.1-1.7 3.5-4z" fill="#ffffff"/></g><circle cx="19.5" cy="5" r="1.3" fill="#c9d4ff"/>'),
    dot: svg('<circle cx="12" cy="12" r="5" fill="#fff" stroke="#0a0628" stroke-width="2"/>'),
    crown: svg(rot(-20, '<path d="M3 18.5L2 7l5.5 4.5L12 4l4.5 7.5L22 7l-1 11.5z" fill="#ffd23f" stroke="#5a3600" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 18.5h18v2.5H3z" fill="#f0a800" stroke="#5a3600" stroke-width="1.3" stroke-linejoin="round"/><path d="M5 15.5l-.5-5 3.2 2.6" fill="none" stroke="#fff6c8" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="14" r="2.1" fill="#c81e4a" stroke="#5a3600" stroke-width=".9"/><circle cx="6.8" cy="15.3" r="1.1" fill="#2a82ec"/><circle cx="17.2" cy="15.3" r="1.1" fill="#2a82ec"/><circle cx="2" cy="7" r="1.4" fill="#fff3b0" stroke="#5a3600" stroke-width=".8"/><circle cx="12" cy="4" r="1.4" fill="#fff3b0" stroke="#5a3600" stroke-width=".8"/><circle cx="22" cy="7" r="1.4" fill="#fff3b0" stroke="#5a3600" stroke-width=".8"/>')),
    ruby: svg('<path d="M12 2l8.5 6.5L12 22 3.5 8.5z" fill="#ffd23f" stroke="#5a3600" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 5.2l5.3 4.1L12 18 6.7 9.3z" fill="#d81e52" stroke="#6a0a24" stroke-width="1"/><path d="M12 5.2L9.7 9.3 12 18M6.7 9.3h10.6" fill="none" stroke="#ff8fb0" stroke-width=".8"/><path d="M8.3 8.8L11.3 6.5" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>'),
    curlTR: svg(rot(90, CURL)), curlBL: svg(rot(270, CURL)),
    prism: svg(PRISM),
    sparkW: svg('<g stroke="#1b0f4a" stroke-width="2.2" stroke-linejoin="round">' + SPARK('#fff') + '</g>' + SPARK('#fff'))
  };
  const INK = '#1b0f4a';
  const STAR1 = 'radial-gradient(circle at 25% 12%,#fff 0 .9px,transparent 1.4px)', STAR2 = 'radial-gradient(circle at 70% 91%,#ffe680 0 1px,transparent 1.5px)';
  const SWEEP = 'linear-gradient(105deg,rgba(255,255,255,0) 44%,rgba(255,255,255,.95) 50%,rgba(255,255,255,0) 56%)';
  const LAVA = 'linear-gradient(100deg,#3a120a 0%,#ff6a1a 9%,#ffd23f 12%,#ff6a1a 15%,#3a120a 24%,#1c0604 44%,#3a120a 56%,#ff7a1a 67%,#ffe27a 70%,#ff7a1a 73%,#3a120a 84%,#1c0604 100%)';
  const RAINBOW = 'linear-gradient(90deg,#ff4d6d,#ffb347,#ffe66d,#6bff95,#4dd2ff,#9b6bff,#ff5cc8,#ff4d6d)';
  /* bc = Farbe der Kontur · bg = Bild(er) der Kontur (border-box) statt einer Farbe · sh = Linien innen/außen und ruhiger Schein ·
     orn = Zierden [Bild, Ecke, Größe] · pulse = pulsierender Schein · ring = bewegte Kontur · …Anim = Bewegung an sichtbaren Zeilen */
  const F = {
    /* ---- Gewöhnlich ---- */
    zucker: { bc: '#ff8fc0', sh: 'inset 0 0 0 1.5px #fff,inset 0 -3px 0 1.5px rgba(214,92,150,.2),0 0 0 1.5px #a83a80,0 3px 0 1.5px #7a2a66',
      orn: [['bonbon', 'left top', 22], ['sprinkle', 'right bottom', 20]] },
    retro: { bc: '#39ff6a', r: '5px', sh: 'inset 0 0 0 1.5px #0b0b1e,inset 0 -3px 0 1.5px rgba(20,60,30,.16),0 0 0 2px #0b0b1e,0 3px 0 2px #0b0b1e',
      orn: [['pxStar', 'left top', 20], ['pxHeart', 'right bottom', 20]] },
    eis: { bc: '#8fd0f2', sh: 'inset 0 0 0 1.5px #fff,inset 0 0 9px rgba(110,195,250,.6),0 0 0 1.5px #2a72aa,0 3px 0 1.5px #1d5a8a',
      orn: [['flake', 'left top', 22], ['shard', 'right bottom', 20]] },
    dschungel: { bc: '#3f9a2e', sh: 'inset 0 0 0 1.5px #8a5a2b,inset 0 -3px 0 1.5px rgba(90,60,20,.16),0 0 0 1.5px #174d12,0 3px 0 1.5px #2a1a08',
      orn: [['leaf', 'left top', 22], ['bloom', 'right bottom', 22]] },
    /* ---- Selten ---- */
    tiefsee: { bg: ['linear-gradient(180deg,#39dede,#1672c8 50%,#0a2f6a)'], sh: 'inset 0 0 0 1.5px rgba(170,250,255,.95),inset 0 -7px 9px -5px rgba(40,200,220,.55),0 0 0 1.5px #06243a,0 3px 0 1.5px #06243a',
      orn: [['bubbles', 'left top', 21], ['coral', 'right bottom', 22]] },
    sakura: { bg: ['linear-gradient(115deg,#3a2428 0 34%,#b02a5c 62%,#ff9fc0)'], sh: 'inset 0 0 0 1.5px #ffd3e2,inset 0 -3px 0 1.5px rgba(216,51,106,.14),0 0 0 1.5px #ffd3e2,0 0 0 3px #3a2428,0 3px 0 3px #3a2428',
      orn: [['blossom', 'left top', 22], ['twig', 'right bottom', 24]] },
    geister: { bg: ['linear-gradient(180deg,#9a72e6,#5a35a8 50%,#2a1650)'], sh: 'inset 0 0 0 1.5px rgba(225,205,255,.9),inset 0 -8px 10px -6px rgba(140,100,220,.55),0 0 0 1.5px #170a2c,0 3px 0 1.5px #170a2c',
      orn: [['bat', 'left top', 24], ['pumpkin', 'right bottom', 20]] },
    /* ---- Episch ---- */
    neon: { bc: '#ff2bd6', sh: 'inset 0 0 0 1px rgba(255,255,255,.9),inset 0 0 9px rgba(255,43,214,.5),0 0 0 1px #6a0a5a,0 0 7px 1px #ff2bd6,0 0 11px 2px rgba(37,232,255,.4)',
      orn: [['tubeTR', 'right top', 20], ['tubeBL', 'left bottom', 20]], pulse: '0 0 12px 3px rgba(37,232,255,.9)', pulseAnim: 'frPulse 2.6s ease-in-out infinite' },
    vulkan: { bg: [LAVA], bgS: '230% 100%', bgR: 'repeat',
      sh: 'inset 0 0 0 1.5px #ff7a1a,inset 0 0 10px rgba(255,90,0,.5),0 0 0 1.5px #1c0604,0 3px 0 1.5px #1c0604,0 0 11px 2px rgba(255,100,0,.6)',
      orn: [['flame', 'left top', 22], ['ember', 'right bottom', 22]], ring: [LAVA], ringS: '230% 100%', ringP: '0 0', ringR: 'repeat', ringAnim: 'frFlow 9s linear infinite' },
    /* ---- Legendär ---- */
    weltall: { bg: [STAR1, STAR2, 'linear-gradient(120deg,#1a1650,#4a3fc0 30%,#2f7ad8 55%,#7a3fc8 78%,#1a1650)'], bgS: '41px 14px,67px 17px,100% 100%', bgR: 'repeat,repeat,no-repeat',
      sh: 'inset 0 0 0 1.5px #c9d4ff,inset 0 0 10px rgba(120,150,255,.45),0 0 0 1.5px #0a0628,0 3px 0 1.5px #0a0628,0 0 11px 2px rgba(120,150,255,.6)',
      orn: [['planet', 'left top', 24], ['stars', 'right bottom', 22], ['dot', 'right top', 7], ['dot', 'left bottom', 6]],
      ring: [SWEEP], ringS: '300% 100%', ringP: '150% 0', ringR: 'no-repeat', ringAnim: 'frSweep 4.6s ease-in-out infinite', ornAnim: 'frTwinkle 2.6s ease-in-out infinite' },
    gold: { bg: ['linear-gradient(135deg,#8a5a00,#f0b400 16%,#fff3b0 32%,#d99a00 48%,#8a5a00 62%,#f0b400 80%,#fff3b0)'],
      sh: 'inset 0 0 0 1.5px #6a4300,inset 0 0 0 3px rgba(255,226,130,.95),inset 0 -3px 0 3px rgba(140,90,20,.16),0 0 0 1.5px #4a2c00,0 3px 0 1.5px #3a2000,0 0 10px 2px rgba(255,200,80,.55)',
      orn: [['crown', 'left top', 24], ['ruby', 'right bottom', 20], ['curlTR', 'right top', 15], ['curlBL', 'left bottom', 15]],
      ring: [SWEEP], ringS: '300% 100%', ringP: '150% 0', ringR: 'no-repeat', ringAnim: 'frSweep 3.8s ease-in-out infinite' },
    /* ---- Mythisch ---- */
    mythos: { bg: [RAINBOW], bgS: '300% 100%', bgR: 'repeat',
      sh: 'inset 0 0 0 1.5px #fff,inset 0 0 10px rgba(255,255,255,.9),inset 0 0 0 3px rgba(255,150,220,.35),0 0 0 1.5px #fff,0 0 0 2.5px ' + INK + ',0 3px 0 2.5px ' + INK + ',0 0 12px 3px rgba(255,120,210,.6)',
      orn: [['prism', 'left top', 22], ['prism', 'right bottom', 22], ['sparkW', 'right top', 13], ['sparkW', 'left bottom', 11]],
      ring: [SWEEP, RAINBOW], ringS: '300% 100%,300% 100%', ringP: '150% 0,0 0', ringR: 'no-repeat,repeat', ringAnim: 'frPrism 5s linear infinite', ornAnim: 'frTwinkle 2s ease-in-out infinite' }
  };
  let css = '@keyframes frPulse{0%,100%{opacity:0}50%{opacity:1}}' +
    '@keyframes frTwinkle{0%,100%{opacity:1}50%{opacity:.72}}' +
    '@keyframes frFlow{to{background-position:-176.923% 0}}' +                                        /* genau eine Bildbreite (230 %) weiter: nahtlos */
    '@keyframes frSweep{0%,45%{background-position:150% 0}75%,100%{background-position:-50% 0}}' +   /* Glanz läuft in einem Drittel der Zeit durch, dann Ruhe */
    '@keyframes frPrism{0%{background-position:150% 0,0 0}45%{background-position:-50% 0,-135% 0}100%{background-position:-50% 0,-300% 0}}';
  /* Zeilenfläche unter einer Verlaufskontur: Creme, eigene Zeile gelb, Profilkarte dunkel (wie ohne Rahmen) */
  css += '.rRow.me[class*="fr-frame_"]{--frA:#fff6c9;--frB:#ffe27a}.rRow.dark[class*="fr-frame_"]{--frA:#5a3fd0;--frB:#3a24a0}';
  let ringCss = '';
  Object.keys(F).forEach(k => {
    const f = F[k], sel = '.fr-frame_' + k;
    let r = 'box-shadow:' + f.sh + '!important;position:relative;' + (f.r ? 'border-radius:' + f.r + ';' : '');
    if (f.bg) {
      const fill = 'linear-gradient(180deg,var(--frA,var(--cream,#fff6e6)),var(--frB,var(--cream,#fff6e6)))';
      r += 'border-color:transparent!important;background-image:' + fill + ',' + f.bg.join(',') + '!important;background-origin:border-box!important;' +
        'background-clip:padding-box' + f.bg.map(() => ',border-box').join('') + '!important;' +
        'background-size:100% 100%,' + (f.bgS || f.bg.map(() => '100% 100%').join(',')) + '!important;background-position:0 0!important;' +
        'background-repeat:no-repeat,' + (f.bgR || 'repeat') + '!important;';
    } else r += 'border-color:' + f.bc + '!important;';
    css += sel + '{' + r + '}';
    css += sel + '::before{content:"";position:absolute;inset:calc(var(--o,1) * -8px);pointer-events:none;z-index:2;background:' +
      f.orn.map(o => ORN[o[0]] + ' ' + o[1] + '/calc(var(--o,1) * ' + o[2] + 'px) calc(var(--o,1) * ' + o[2] + 'px) no-repeat').join(',') + '}';
    if (f.ornAnim) css += sel + '.cosVis::before{animation:' + f.ornAnim + '}';
    /* Schein-Puls: eigene Ebene, nur Deckkraft */
    if (f.pulse) css += sel + '.cosVis::after{content:"";position:absolute;inset:calc(var(--bw,3px) * -1);border-radius:inherit;pointer-events:none;box-shadow:' + f.pulse + ';animation:' + f.pulseAnim + '}';
    /* Bewegte Kontur (Glanzlauf, Lavafluss, Regenbogen): eigene Ebene genau über der Kontur, innen ausgestanzt – so wird beim
       Animieren nur dieser Ring neu gezeichnet, nicht die Zeile mit Namen und Titel. Nur an sichtbaren Zeilen. */
    if (f.ring) ringCss += sel + '.cosVis::after{content:"";position:absolute;inset:calc(var(--bw,3px) * -1);box-sizing:border-box;border:var(--bw,3px) solid transparent;border-radius:inherit;pointer-events:none;' +
      'background-image:' + f.ring.join(',') + ';background-origin:border-box;background-clip:border-box;background-size:' + f.ringS + ';background-position:' + f.ringP + ';background-repeat:' + f.ringR + ';' +
      '-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);' +
      'transform:translateZ(0);animation:' + f.ringAnim + '}';
  });
  css += '@supports ((-webkit-mask-composite:xor) or (mask-composite:exclude)){' + ringCss + '}';
  css += '@media (prefers-reduced-motion:reduce){[class*="fr-frame_"]::before{animation:none!important}[class*="fr-frame_"]::after{display:none!important}}';
  /* Vorschaubild: kleine Listenzeile (Medaille, Name, Punkte) im Rahmen. Grundgröße passt in die Pack-Reihe (54 px),
     in der Shop-Karte und der Kisten-Karte größer. */
  css += '.frTh{display:grid;place-items:center;width:46px;height:32px;--o:.5}.cosMini>.cthumb.frTh{transform:none}' +
    '.frRow{--bw:2px;box-sizing:border-box;display:flex;align-items:center;gap:3px;width:38px;height:23px;padding:0 4px;border-radius:8px;background:#fff6e6;border:2px solid #1b0f4a;box-shadow:inset 0 -2px 0 rgba(140,90,40,.14),0 2px 0 #1b0f4a}' +
    '.frRow u{display:block;text-decoration:none}.frRow .m{flex:none;width:9px;height:9px;border-radius:50%;background:linear-gradient(180deg,#ffe98a,#f0a500);border:1.5px solid #1b0f4a}' +
    '.frRow .t{flex:1;display:flex;flex-direction:column;gap:2px}.frRow .t u{height:3px;border-radius:2px;background:#1b0f4a}.frRow .t u+u{width:62%;height:2px;background:#b3a6d6}' +
    '.frRow .s{flex:none;width:6px;height:4px;border-radius:2px;background:#1b0f4a}' +
    ':is(.cosThumb,.crThumb)>.cthumb.frTh{transform:none;width:100%;height:100%;--o:.85}' +
    ':is(.cosThumb,.crThumb)>.cthumb.frTh .frRow{--bw:3px;width:min(80%,132px);height:50px;padding:0 9px;gap:7px;border-width:3px;border-radius:15px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.frTh .m{width:22px;height:22px;border-width:2.5px}:is(.cosThumb,.crThumb)>.cthumb.frTh .t{gap:5px}' +
    ':is(.cosThumb,.crThumb)>.cthumb.frTh .t u{height:7px;border-radius:4px}:is(.cosThumb,.crThumb)>.cthumb.frTh .t u+u{height:5px}:is(.cosThumb,.crThumb)>.cthumb.frTh .s{width:17px;height:8px;border-radius:3px}';
  return {
    apply() { X.rankRender(); }, off() { X.rankRender(); },
    thumb(it) {
      const d = document.createElement('div'); d.className = 'cthumb frTh';
      const r = document.createElement('i'); r.className = 'frRow fr-' + it.id + ' cosVis';
      r.innerHTML = '<u class="m"></u><u class="t"><u></u><u></u></u><u class="s"></u>';
      d.appendChild(r); return d;
    },
    css
  };
});
