# Audio-Aufträge: Musik (Suno)

12 Tracks, je **rein instrumental**, ca. 2–3 Minuten, nahtlos loopbar, gleichmäßige Energie (nicht ablenkend), original (keine Anlehnung an bekannte Melodien/Künstler).
Danach: MP3 ≤ 128 kbps, auf ca. −16 LUFS normalisieren (`ffmpeg -i in.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -b:a 128k out.mp3`), Datei nach `audio/music/<key>.mp3`, Themenschlüssel in `AUDIO_READY.music` (index.html) eintragen, `node tools/audio-check.js`.

Ein Item ersetzt die **Spielmusik**; die Menümusik bleibt Standard.

| Datei | Titel | Style-Prompt (Suno) | Ziellänge |
|---|---|---|---|
| `audio/music/zucker.mp3` | Zuckerwatten-Walzer | playful cheerful candy-land tune, glockenspiel, pizzicato strings, celesta, light ukulele, bouncy 3/4 waltz feel, 108 BPM, sweet and bright, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/retro.mp3` | Pixel-Party | upbeat chiptune, 8-bit square and triangle leads, NES-style arpeggios, punchy noise drums, 128 BPM, catchy but not busy, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/eis.mp3` | Eiskristall-Glocken | gentle wintery piano with glass bells and soft celesta, airy pads, sparkling, calm and crystalline, 92 BPM, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/dschungel.mp3` | Dschungeltrommeln | tribal percussion groove, hand drums, marimba, wooden shakers, light flute, warm adventurous jungle mood, 112 BPM, no animal noises over the beat, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/tiefsee.mp3` | Tiefseeträume | ambient chillout, deep underwater pads, soft plucks with delay, gentle sub bass, slow bubbly textures, 84 BPM, calm and floating, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/sakura.mp3` | Kirschblütengarten | calm Japanese-inspired garden music, koto, shakuhachi flute, soft taiko accents, zen and peaceful, 80 BPM, original melody, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/geister.mp3` | Spukorgel | playful spooky tune, church organ and harpsichord, plucky pizzicato, light theremin-like synth, mischievous not scary, 104 BPM, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/neon.mp3` | Neon-Highway | synthwave, retro analog synths, gated drums, pulsing bassline, night drive mood, 112 BPM, energetic but steady, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/vulkan.mp3` | Vulkanrhythmus | epic powerful drums, deep toms, low brass stabs, dark driving rhythm, dramatic but not overwhelming, 100 BPM, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/weltall.mp3` | Sternenreise | orchestral ambient with space synths, shimmering arpeggios, soft strings, wide cosmic pads, 90 BPM, wondrous and calm, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/gold.mp3` | Goldene Lounge | jazzy lounge with light big band, muted trumpet, upright bass, brushed drums, Rhodes piano, classy and relaxed, 100 BPM, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |
| `audio/music/mythos.mp3` | Hymne des Prismas | hymnic epic orchestral piece, choir pads without words, bright brass, harp glissandi, crystal bells, majestic and uplifting, 96 BPM, the most elaborate track, instrumental, no vocals, seamless loop, steady energy, game background music | 2:30 |

**Generierungen:** 12 (je Track eine Suno-Anfrage; Suno liefert je Anfrage 2 Fassungen, die bessere wird gewählt) + 12 Downloads (vorhanden: 57 Download-Credits).
