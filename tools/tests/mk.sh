#!/bin/bash
# Testseiten bauen: www (Firebase blockiert) und www_fb (Mock auf 8791), beide mit Test-Haken
set -e
S=/tmp/claude-0/s/958345911655/scratchpad
HOOK='window.__t = { get state() { return state; }, get daily() { return daily; }, Daily, MODES, modeForDay, dayOf, dayStart, dayOrder, cycleOrder, startDaily, startClassic, spawnBody, get bodies() { return bodies; }, setScore(v) { score = v; }, get score() { return score; }, beginEnding, tryDrop, get Mx() { return Mx; }, get coins() { return coins; }, Voice, VoiceBank, RADII, get WARN_Y() { return WARN_Y; }, get current() { return current; }, get next() { return next; }, setAim, get aimX() { return aimX; }, held, Rank, openDaily, get cooldown() { return cooldown; }, startMode(i) { daily = { day: dayOf(Date.now()), mode: MODES[i], goal: MODES[i].goal }; startGame(); }, validList, rewardFor, fmtValue, goalText, get best() { return best; }, step, get merges() { return merges; }, get comboTimer() { return comboTimer; }, laneX, get maxTier() { return maxTier; }, usePower, get targetMode() { return targetMode; }, get inv() { return inv; }, restartRound, pause, playDaily, maybeShowReward, shakeJar, get gems() { return gems; }, Wallet, get shownCoins() { return shownCoins; }, buy: (id) => buy(id, document.querySelector("#shopList .buy[data-id=" + id + "]")), doRevive, get roundGems() { return roundGems; }, gemRewardFor, finishMerge, get flyCoins() { return flyCoins; }, GEM_PACKS, get H() { return H; }, get isPc() { return isPc; }, get scale() { return scale; }, get offX() { return offX; }, get offY() { return offY; }, Music, drawPreview, QR, Link, LinkUi, CosFx, Cosmetics, PACK_BY_ID, COS_BY_ID, Stats, grantCosmetic, VoicePack, Ach, AchUi, ACHIEVEMENTS, ACH_BY_ID, ERFOLG_REWARDS, grantCrate, openAchievements, STAT_DEFS, dayOf, CosPreview, decorate: decorateProfile, cosApi, cosProf: cosProfileDemo, openCosPreview: id => CosPreview.openItem(COS_BY_ID[id]), CosMods, COSMETICS_CATALOG, RADII, VoiceSel, VOICE_NAMEBOUND, VOICE_AVAIL, STAGE_NAMES_DEFAULT, Crates, CrateFx, CrateUi, SrvTime, rollCrate, LOOT_TABLES, crateResume, DAILY_CRATE_DAY, maybeShowReward, CrateDev, crateTierDist, CRATE_UPGRADE, CRATE_TIERS, CrateAudio, ERFOLG_REWARDS, CRATE_GIFTS, CrateMix, Sound, CRATE_SPRITE, get comboCount() { return comboCount; }, get comboTimer() { return comboTimer; }, setCurrent(v) { current = v; }, get pops() { return pops; }, CosUi, COSMETIC_THEMES, COSMETIC_SLOTS, get uiK() { return uiK; }, get fxLoad() { return typeof fxLoad === "undefined" ? 0 : fxLoad; }, Save, Konto, Stats, flyCoins, ev(c) { return eval(c); } };\n/* Start */'
for d in www www_fb; do mkdir -p $S/$d; [ -e $S/$d/audio ] || ln -s /home/user/merge/audio $S/$d/audio; [ -e $S/$d/cosmetics ] || ln -s /home/user/merge/cosmetics $S/$d/cosmetics; cp /home/user/merge/version.json $S/$d/; done
python3 - "$HOOK" <<'PY'
import sys
S='/tmp/claude-0/s/958345911655/scratchpad'
src=open('/home/user/merge/index.html',encoding='utf-8').read()
assert src.count('/* Start */')==1
t=src.replace('/* Start */', sys.argv[1].replace('\\n','\n'))
open(S+'/www/index.html','w',encoding='utf-8').write(t)
f=t.replace("'https://fruchtfusion-ebefb-default-rtdb.europe-west1.firebasedatabase.app'","'http://localhost:8791'").replace("'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='","'http://localhost:8791/signup?key='").replace("'https://securetoken.googleapis.com/v1/token?key='","'http://localhost:8791/token?key='")
assert f.count('localhost:8791')==3
open(S+'/www_fb/index.html','w',encoding='utf-8').write(f)
PY
echo built
