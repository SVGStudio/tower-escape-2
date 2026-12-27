gdjs.MenuCode = {};
gdjs.MenuCode.localVariables = [];
gdjs.MenuCode.idToCallbackMap = new Map();
gdjs.MenuCode.GDCarteObjects1= [];
gdjs.MenuCode.GDCarteObjects2= [];
gdjs.MenuCode.GDCarteObjects3= [];
gdjs.MenuCode.GDBtnJouerObjects1= [];
gdjs.MenuCode.GDBtnJouerObjects2= [];
gdjs.MenuCode.GDBtnJouerObjects3= [];
gdjs.MenuCode.GDBtnRenaissanceObjects1= [];
gdjs.MenuCode.GDBtnRenaissanceObjects2= [];
gdjs.MenuCode.GDBtnRenaissanceObjects3= [];
gdjs.MenuCode.GDIconeOrObjects1= [];
gdjs.MenuCode.GDIconeOrObjects2= [];
gdjs.MenuCode.GDIconeOrObjects3= [];
gdjs.MenuCode.GDTexteTitreObjects1= [];
gdjs.MenuCode.GDTexteTitreObjects2= [];
gdjs.MenuCode.GDTexteTitreObjects3= [];
gdjs.MenuCode.GDTexteStatsObjects1= [];
gdjs.MenuCode.GDTexteStatsObjects2= [];
gdjs.MenuCode.GDTexteStatsObjects3= [];
gdjs.MenuCode.GDTexteOrMenuObjects1= [];
gdjs.MenuCode.GDTexteOrMenuObjects2= [];
gdjs.MenuCode.GDTexteOrMenuObjects3= [];
gdjs.MenuCode.GDTexteCarteObjects1= [];
gdjs.MenuCode.GDTexteCarteObjects2= [];
gdjs.MenuCode.GDTexteCarteObjects3= [];
gdjs.MenuCode.GDTexteJouerObjects1= [];
gdjs.MenuCode.GDTexteJouerObjects2= [];
gdjs.MenuCode.GDTexteJouerObjects3= [];
gdjs.MenuCode.GDTexteRenaissanceObjects1= [];
gdjs.MenuCode.GDTexteRenaissanceObjects2= [];
gdjs.MenuCode.GDTexteRenaissanceObjects3= [];
gdjs.MenuCode.GDTexteAideObjects1= [];
gdjs.MenuCode.GDTexteAideObjects2= [];
gdjs.MenuCode.GDTexteAideObjects3= [];
gdjs.MenuCode.GDHerosObjects1= [];
gdjs.MenuCode.GDHerosObjects2= [];
gdjs.MenuCode.GDHerosObjects3= [];
gdjs.MenuCode.GDPlateformeObjects1= [];
gdjs.MenuCode.GDPlateformeObjects2= [];
gdjs.MenuCode.GDPlateformeObjects3= [];
gdjs.MenuCode.GDMurTorcheObjects1= [];
gdjs.MenuCode.GDMurTorcheObjects2= [];
gdjs.MenuCode.GDMurTorcheObjects3= [];
gdjs.MenuCode.GDMurFenetreObjects1= [];
gdjs.MenuCode.GDMurFenetreObjects2= [];
gdjs.MenuCode.GDMurFenetreObjects3= [];
gdjs.MenuCode.GDPilierObjects1= [];
gdjs.MenuCode.GDPilierObjects2= [];
gdjs.MenuCode.GDPilierObjects3= [];
gdjs.MenuCode.GDPanneauObjects1= [];
gdjs.MenuCode.GDPanneauObjects2= [];
gdjs.MenuCode.GDPanneauObjects3= [];
gdjs.MenuCode.GDTexteJourObjects1= [];
gdjs.MenuCode.GDTexteJourObjects2= [];
gdjs.MenuCode.GDTexteJourObjects3= [];
gdjs.MenuCode.GDBtnRecupObjects1= [];
gdjs.MenuCode.GDBtnRecupObjects2= [];
gdjs.MenuCode.GDBtnRecupObjects3= [];
gdjs.MenuCode.GDBtnPubJourObjects1= [];
gdjs.MenuCode.GDBtnPubJourObjects2= [];
gdjs.MenuCode.GDBtnPubJourObjects3= [];
gdjs.MenuCode.GDTexteRecupObjects1= [];
gdjs.MenuCode.GDTexteRecupObjects2= [];
gdjs.MenuCode.GDTexteRecupObjects3= [];
gdjs.MenuCode.GDTextePubJourObjects1= [];
gdjs.MenuCode.GDTextePubJourObjects2= [];
gdjs.MenuCode.GDTextePubJourObjects3= [];
gdjs.MenuCode.GDBtnSonOnObjects1= [];
gdjs.MenuCode.GDBtnSonOnObjects2= [];
gdjs.MenuCode.GDBtnSonOnObjects3= [];
gdjs.MenuCode.GDBtnSonOffObjects1= [];
gdjs.MenuCode.GDBtnSonOffObjects2= [];
gdjs.MenuCode.GDBtnSonOffObjects3= [];
gdjs.MenuCode.GDTexteMissionObjects1= [];
gdjs.MenuCode.GDTexteMissionObjects2= [];
gdjs.MenuCode.GDTexteMissionObjects3= [];


gdjs.MenuCode.userFunc0x1b6dbe0 = function GDJSInlineCode(runtimeScene) {
"use strict";
// === Menu : sauvegarde, boutique d'améliorations, renaissance, bouton JOUER ===
const M = runtimeScene.__M || (runtimeScene.__M = {});
const G = runtimeScene.getGame().getVariables();
const dt = Math.min(0.05, runtimeScene.getElapsedTime() / 1000);
const objs = (n) => runtimeScene.getObjects(n) || [];
if (!M.ok) {
  M.ok = true; M.time = 0;
  if (!G.get('Charge').getAsBoolean()) gdjs.__TI.load(G);
  M.save = () => gdjs.__TI.save(G);
  gdjs.__TI.gameplay(false);
  M.sfx = (name) => { const v = runtimeScene.getVariables().get('Son').getChild(name); v.setNumber(v.getAsNumber() + 1); };
  // Les 4 améliorations (prix de chaque niveau)
  M.shop = [
    { key: 'DoubleSaut', title: 'DOUBLE JUMP', costs: [80, 450], info: ['Jump again in the air', 'Triple jump!', 'MAX'] },
    { key: 'Dash', title: 'DASH', costs: [120, 350, 900], info: ['Shift: quick dash', 'Faster cooldown', 'Even faster', 'MAX'] },
    { key: 'Aimant', title: 'MAGNET', costs: [50, 150, 400, 1000], info: ['Attracts coins', 'Bigger range', 'Bigger range', 'Huge range', 'MAX'] },
    { key: 'Saut', title: 'SUPER JUMP', costs: [60, 180, 450, 1100], info: ['+6% jump height', '+12% jump', '+18% jump', '+24% jump', 'MAX'] },
  ];
  const cards = objs('Carte').slice().sort((a, b) => a.getX() - b.getX());
  const texts = objs('TexteCarte').slice().sort((a, b) => a.getX() - b.getX());
  M.shop.forEach((s, i) => { s.card = cards[i]; s.text = texts[i]; s.bx = cards[i].getX(); s.by = cards[i].getY(); s.pop = 0; s.shake = 0; });
  M.hero = objs('Heros')[0];
  M.heroY = M.hero ? M.hero.getY() : 0;
  M.btn = [objs('BtnJouer')[0], objs('BtnRenaissance')[0]];
  M.btn.forEach((b) => { if (b) { b.__x = b.getX(); b.__y = b.getY(); } });
}
M.time += dt;
const TI = gdjs.__TI;
const C = TI.cadre(runtimeScene);
runSceneCam: { const l = runtimeScene.getLayer(''); l.setCameraX(640); l.setCameraY(360); }
if (!M.murs) {
  // Mur prolongé des deux côtés pour les écrans très larges
  M.murs = true;
  const murs = objs('MurTorche').slice();
  const xs = murs.map((m) => m.getX()), g = Math.min(...xs), d = Math.max(...xs);
  for (const m of murs) for (const [bord, x] of [[g, g - 480], [d, d + 480]]) if (m.getX() === bord) {
    const n = runtimeScene.createObject('MurTorche');
    n.setPosition(x, m.getY()); n.setZ(m.getZ()); n.setWidth(m.getWidth()); n.setHeight(m.getHeight()); n.setDepth(m.getDepth());
  }
}
const R = G.get('Renaissances').getAsNumber();
const gold = G.get('Or').getAsNumber();
const record = G.get('Record').getAsNumber();
const rebirthNeed = 150 * (R + 1);
const niv = (k) => G.get('Niv').getChild(k).getAsNumber();

// Souris / toucher
const cx = gdjs.evtTools.input.getCursorX(runtimeScene, 'UI', 0);
const cy = gdjs.evtTools.input.getCursorY(runtimeScene, 'UI', 0);
let clicked = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, 'Left') && !TI.pub;
if (TI.son(runtimeScene, C, clicked)) clicked = false;
TI.reglages(runtimeScene, C);
const over = (o) => o && o.isVisible() && o.insideObject(cx, cy);

// Récompense quotidienne : une série de 7 jours, de plus en plus grosse
if (M.daily === undefined) {
  M.daily = null; M.dailyCool = 0;
  const d = new Date();
  const day = (x) => x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate();
  const today = day(d), yesterday = day(new Date(d.getTime() - 86400000));
  let st = {};
  st = TI.read('TourInfinieJour') || {};
  if (st.last !== today && G.get('Parties').getAsNumber() > 0) {
    const streak = st.last === yesterday ? (st.streak || 0) + 1 : 1;
    const idx = (streak - 1) % 7;
    const base = [25, 40, 60, 80, 110, 150, 250][idx];
    M.daily = { streak, idx, gold: Math.round(base * (1 + 0.5 * R)), t: 0, today };
    const pubOk = TI.pubsOk();
    M.daily.items = ['Panneau', 'TexteJour', 'BtnRecup', 'TexteRecup', 'BtnPubJour', 'TextePubJour'].map((n) => objs(n)[0]).filter(Boolean);
    for (const o of M.daily.items) { o.__y0 = o.getY(); o.hide(false); }
    const bpj = objs('BtnPubJour')[0]; if (bpj) bpj.setWidth(280);
    if (!pubOk) for (const n of ['BtnPubJour', 'TextePubJour']) { const o = objs(n)[0]; if (o) o.hide(true); }
    const cal = [];
    for (let i = 0; i < 7; i++) cal.push(i < idx ? 'v' : i === idx ? '[' + (i + 1) + ']' : String(i + 1));
    objs('TexteJour')[0].setText('DAILY GIFT - DAY ' + streak + '\n' + cal.join('  ') + '\n+' + M.daily.gold + ' gold\nCome back tomorrow for more!');
    objs('TexteRecup')[0].setText('CLAIM');
    objs('TextePubJour')[0].setText('x3 GOLD (ad)');
    M.sfx('Renaissance');
  }
}
if (M.daily) {
  const D = M.daily; D.t += dt;
  const pubNow = TI.pubsOk() && !D.sansPub;
  for (const n of ['BtnPubJour', 'TextePubJour']) { const o = objs(n)[0]; if (o) o.hide(!pubNow); }
  // Sans bouton pub, CLAIM est centré dans le panneau
  for (const n of ['BtnRecup', 'TexteRecup']) { const o = objs(n)[0]; if (o) { if (o.__x0 === undefined) o.__x0 = o.getX(); o.setX(o.__x0 + (pubNow ? 0 : 130)); } }
  const p = Math.min(1, D.t / 0.5);
  const ease = 1 + 1.7 * Math.pow(p - 1, 3) + 0.7 * Math.pow(p - 1, 2);
  for (const o of D.items) o.setY(o.__y0 - 720 * (1 - ease));
  for (const n of ['BtnRecup', 'BtnPubJour']) { const b = objs(n)[0]; if (b) { const s = 1 + (over(b) ? 0.06 : 0) + 0.03 * Math.sin(M.time * 5 + n.length); if (n === 'BtnPubJour') { b.setWidth(280 * s); b.setHeight(80 * s); } else b.setScale(s); } }
  const ready = D.t > 0.6;
  const key = (k) => gdjs.evtTools.input.isKeyPressed(runtimeScene, k);
  let mult = 0;
  if (ready && !D.wait && ((clicked && over(objs('BtnRecup')[0])) || key('Space') || key('Return'))) mult = 1;
  if (ready && !D.wait && clicked && over(objs('BtnPubJour')[0])) {
    D.wait = true;
    TI.ad(runtimeScene, 'rewarded', (ok) => { D.wait = false; if (ok) D.vu = true; else { D.sansPub = true; objs('TexteJour')[0].setText('DAILY GIFT - DAY ' + D.streak + '\n+' + D.gold + ' gold\nNo ad available right now'); } });
  }
  if (D.vu) mult = 3;
  if (mult > 0) {
    G.get('Or').add(D.gold * mult); M.save(); M.goldPop = 1; M.flash = 1; M.sfx('Achat');
    TI.write('TourInfinieJour', { last: D.today, streak: D.streak });
    for (const o of D.items) { o.setY(o.__y0); o.hide(true); }
    M.daily = null; M.dailyCool = 0.5;
  }
  clicked = false;
}
M.dailyCool = Math.max(0, (M.dailyCool || 0) - dt);
const popup = !!M.daily || M.dailyCool > 0;

// Cartes d'amélioration
for (const s of M.shop) {
  const lvl = niv(s.key);
  const max = s.costs.length;
  const cost = lvl < max ? s.costs[lvl] : 0;
  s.pop = Math.max(0, s.pop - dt * 3); s.shake = Math.max(0, s.shake - dt * 3);
  const sc = (over(s.card) ? 1.05 : 1) + 0.12 * Math.sin(s.pop * Math.PI);
  s.card.setScale(sc);
  s.card.setX(s.bx + 125 * (1 - sc) + Math.sin(M.time * 60) * 8 * s.shake);
  s.card.setY(s.by + 105 * (1 - sc));
  const stars = '*'.repeat(lvl) + '-'.repeat(max - lvl);
  s.text.setText(s.title + '\n' + stars + '\n' + s.info[lvl] + '\n' + (lvl < max ? cost + ' gold' : ''));
  s.text.setColor(lvl >= max ? '140;255;160' : gold >= cost ? '255;255;255' : '200;190;220');
  if (clicked && over(s.card)) {
    if (lvl < max && gold >= cost) {
      G.get('Or').setNumber(gold - cost);
      G.get('Niv').getChild(s.key).setNumber(lvl + 1);
      s.pop = 1; M.goldPop = 1; M.sfx('Achat'); M.save();
    } else { s.shake = 1; M.sfx('Non'); }
  }
}

// Bouton JOUER
const [play, reb] = M.btn;
for (const b of M.btn) if (b) {
  const sc = over(b) ? 1.07 : 1;
  b.setScale(b.getScaleX() + (sc - b.getScaleX()) * Math.min(1, dt * 12));
  b.setX(b.__x + b.getWidth() / b.getScaleX() * (1 - b.getScaleX()) / 2);
  b.setY(b.__y + b.getHeight() / b.getScaleY() * (1 - b.getScaleY()) / 2);
}
const goPlay = !popup && ((clicked && over(play)) || gdjs.evtTools.input.isKeyPressed(runtimeScene, 'Space') || gdjs.evtTools.input.isKeyPressed(runtimeScene, 'Return'));
if (goPlay && !M.leaving) {
  M.leaving = true; M.sfx('Achat');
  gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, 'Tour', true);
}
// Bouton RENAISSANCE
const canRebirth = record >= rebirthNeed;
const tr = (objs('TexteRenaissance') || [])[0];
if (tr) tr.setText(canRebirth ? 'REBIRTH: gold x' + (1 + 0.5 * (R + 1)) : 'REBIRTH at ' + rebirthNeed + ' m');
if (reb) reb.setColor(canRebirth ? '255;255;255' : '130;120;150');
if (clicked && over(reb)) {
  if (canRebirth) {
    G.get('Renaissances').setNumber(R + 1);
    G.get('Or').setNumber(0);
    for (const s of M.shop) G.get('Niv').getChild(s.key).setNumber(0);
    M.save(); M.sfx('Renaissance'); M.flash = 1;
    M.shop.forEach((s) => (s.pop = 1));
  } else { M.sfx('Non'); }
}

// Textes
const tOr = objs('TexteOrMenu')[0];
if (tOr) { tOr.setText(String(Math.floor(G.get('Or').getAsNumber()))); M.goldPop = Math.max(0, (M.goldPop || 0) - dt * 4); tOr.setScale(1 + 0.25 * M.goldPop); }
const tS = objs('TexteStats')[0];
if (tS) tS.setText('Best: ' + record + ' m     Rebirths: ' + R + '  (gold x' + (1 + 0.5 * R) + ')');
const tMi = objs('TexteMission')[0];
if (tMi) { const mi = TI.mission(G.get('Mission').getAsNumber()); tMi.setText('Mission: ' + mi.texte + '  (+' + Math.round(mi.or * (1 + 0.5 * R)) + ' gold)'); }
const tAi = objs('TexteAide')[0];
if (tAi) tAi.setText(TI.mobile() ? 'Climb as high as you can and buy upgrades!' : 'Arrows / WASD: move   -   Space: jump   -   Shift or X: dash   -   M: sound');
const iOr = objs('IconeOr')[0]; if (iOr) { iOr.setX(C.g + 30); iOr.setY(C.h + 32); }
if (tOr) { tOr.setX(C.g + 88); tOr.setY(C.h + 28); }
const title = objs('TexteTitre')[0];
if (title) title.setAngle(Math.sin(M.time * 1.5) * 2);

// Héros qui respire et saute de joie
if (M.hero) {
  const t = M.time % 2.4;
  let jump = 0, sy = 1 + 0.04 * Math.sin(M.time * 3);
  if (t < 0.6) { jump = Math.sin(t / 0.6 * Math.PI) * 70; sy = 1.12; }
  else if (t < 0.75) sy = 0.8;
  if (M.flash > 0) { M.flash = Math.max(0, M.flash - dt); jump += Math.sin(M.flash * Math.PI) * 120; }
  M.hero.setY(M.heroY - jump);
  M.hero.setHeight(184 * sy); M.hero.setWidth(130 / Math.sqrt(sy)); M.hero.setDepth(117 / Math.sqrt(sy));
  M.hero.setRotationY(Math.sin(M.time * 0.8) * 35);
  M.hero.setAngle(t < 0.6 ? (t / 0.6) * 360 * (Math.floor(M.time / 2.4) % 3 === 0 ? 1 : 0) : 0);
}
};
gdjs.MenuCode.eventsList0 = function(runtimeScene) {

{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.runtimeScene.sceneJustBegins(runtimeScene);
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playMusic(runtimeScene, "Forest Frolic Loop.aac", true, 30, 1);
}
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
{isConditionTrue_0 = (runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Achat").getAsNumber() > 0);
}
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playSound(runtimeScene, "sfx_gem.ogg", false, 70, 1);
}
{runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Achat").setNumber(0);
}
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
{isConditionTrue_0 = (runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Non").getAsNumber() > 0);
}
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playSound(runtimeScene, "sfx_bump.ogg", false, 60, 0.7);
}
{runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Non").setNumber(0);
}
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
{isConditionTrue_0 = (runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Renaissance").getAsNumber() > 0);
}
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playSound(runtimeScene, "Powerup 4.aac", false, 80, 1);
}
{runtimeScene.getScene().getVariables().getFromIndex(3).getChild("Renaissance").setNumber(0);
}
}

}


};gdjs.MenuCode.eventsList1 = function(runtimeScene) {

{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.runtimeScene.sceneJustBegins(runtimeScene);
if (isConditionTrue_0) {
{gdjs.evtsExt__TourCommun__Preparer.func(runtimeScene, null);
}
}

}


{


gdjs.MenuCode.userFunc0x1b6dbe0(runtimeScene);

}


{


gdjs.MenuCode.eventsList0(runtimeScene);
}


};

gdjs.MenuCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs.MenuCode.GDCarteObjects1.length = 0;
gdjs.MenuCode.GDCarteObjects2.length = 0;
gdjs.MenuCode.GDCarteObjects3.length = 0;
gdjs.MenuCode.GDBtnJouerObjects1.length = 0;
gdjs.MenuCode.GDBtnJouerObjects2.length = 0;
gdjs.MenuCode.GDBtnJouerObjects3.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects1.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects2.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects3.length = 0;
gdjs.MenuCode.GDIconeOrObjects1.length = 0;
gdjs.MenuCode.GDIconeOrObjects2.length = 0;
gdjs.MenuCode.GDIconeOrObjects3.length = 0;
gdjs.MenuCode.GDTexteTitreObjects1.length = 0;
gdjs.MenuCode.GDTexteTitreObjects2.length = 0;
gdjs.MenuCode.GDTexteTitreObjects3.length = 0;
gdjs.MenuCode.GDTexteStatsObjects1.length = 0;
gdjs.MenuCode.GDTexteStatsObjects2.length = 0;
gdjs.MenuCode.GDTexteStatsObjects3.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects1.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects2.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects3.length = 0;
gdjs.MenuCode.GDTexteCarteObjects1.length = 0;
gdjs.MenuCode.GDTexteCarteObjects2.length = 0;
gdjs.MenuCode.GDTexteCarteObjects3.length = 0;
gdjs.MenuCode.GDTexteJouerObjects1.length = 0;
gdjs.MenuCode.GDTexteJouerObjects2.length = 0;
gdjs.MenuCode.GDTexteJouerObjects3.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects1.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects2.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects3.length = 0;
gdjs.MenuCode.GDTexteAideObjects1.length = 0;
gdjs.MenuCode.GDTexteAideObjects2.length = 0;
gdjs.MenuCode.GDTexteAideObjects3.length = 0;
gdjs.MenuCode.GDHerosObjects1.length = 0;
gdjs.MenuCode.GDHerosObjects2.length = 0;
gdjs.MenuCode.GDHerosObjects3.length = 0;
gdjs.MenuCode.GDPlateformeObjects1.length = 0;
gdjs.MenuCode.GDPlateformeObjects2.length = 0;
gdjs.MenuCode.GDPlateformeObjects3.length = 0;
gdjs.MenuCode.GDMurTorcheObjects1.length = 0;
gdjs.MenuCode.GDMurTorcheObjects2.length = 0;
gdjs.MenuCode.GDMurTorcheObjects3.length = 0;
gdjs.MenuCode.GDMurFenetreObjects1.length = 0;
gdjs.MenuCode.GDMurFenetreObjects2.length = 0;
gdjs.MenuCode.GDMurFenetreObjects3.length = 0;
gdjs.MenuCode.GDPilierObjects1.length = 0;
gdjs.MenuCode.GDPilierObjects2.length = 0;
gdjs.MenuCode.GDPilierObjects3.length = 0;
gdjs.MenuCode.GDPanneauObjects1.length = 0;
gdjs.MenuCode.GDPanneauObjects2.length = 0;
gdjs.MenuCode.GDPanneauObjects3.length = 0;
gdjs.MenuCode.GDTexteJourObjects1.length = 0;
gdjs.MenuCode.GDTexteJourObjects2.length = 0;
gdjs.MenuCode.GDTexteJourObjects3.length = 0;
gdjs.MenuCode.GDBtnRecupObjects1.length = 0;
gdjs.MenuCode.GDBtnRecupObjects2.length = 0;
gdjs.MenuCode.GDBtnRecupObjects3.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects1.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects2.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects3.length = 0;
gdjs.MenuCode.GDTexteRecupObjects1.length = 0;
gdjs.MenuCode.GDTexteRecupObjects2.length = 0;
gdjs.MenuCode.GDTexteRecupObjects3.length = 0;
gdjs.MenuCode.GDTextePubJourObjects1.length = 0;
gdjs.MenuCode.GDTextePubJourObjects2.length = 0;
gdjs.MenuCode.GDTextePubJourObjects3.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects1.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects2.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects3.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects1.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects2.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects3.length = 0;
gdjs.MenuCode.GDTexteMissionObjects1.length = 0;
gdjs.MenuCode.GDTexteMissionObjects2.length = 0;
gdjs.MenuCode.GDTexteMissionObjects3.length = 0;

gdjs.MenuCode.eventsList1(runtimeScene);
gdjs.MenuCode.GDCarteObjects1.length = 0;
gdjs.MenuCode.GDCarteObjects2.length = 0;
gdjs.MenuCode.GDCarteObjects3.length = 0;
gdjs.MenuCode.GDBtnJouerObjects1.length = 0;
gdjs.MenuCode.GDBtnJouerObjects2.length = 0;
gdjs.MenuCode.GDBtnJouerObjects3.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects1.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects2.length = 0;
gdjs.MenuCode.GDBtnRenaissanceObjects3.length = 0;
gdjs.MenuCode.GDIconeOrObjects1.length = 0;
gdjs.MenuCode.GDIconeOrObjects2.length = 0;
gdjs.MenuCode.GDIconeOrObjects3.length = 0;
gdjs.MenuCode.GDTexteTitreObjects1.length = 0;
gdjs.MenuCode.GDTexteTitreObjects2.length = 0;
gdjs.MenuCode.GDTexteTitreObjects3.length = 0;
gdjs.MenuCode.GDTexteStatsObjects1.length = 0;
gdjs.MenuCode.GDTexteStatsObjects2.length = 0;
gdjs.MenuCode.GDTexteStatsObjects3.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects1.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects2.length = 0;
gdjs.MenuCode.GDTexteOrMenuObjects3.length = 0;
gdjs.MenuCode.GDTexteCarteObjects1.length = 0;
gdjs.MenuCode.GDTexteCarteObjects2.length = 0;
gdjs.MenuCode.GDTexteCarteObjects3.length = 0;
gdjs.MenuCode.GDTexteJouerObjects1.length = 0;
gdjs.MenuCode.GDTexteJouerObjects2.length = 0;
gdjs.MenuCode.GDTexteJouerObjects3.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects1.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects2.length = 0;
gdjs.MenuCode.GDTexteRenaissanceObjects3.length = 0;
gdjs.MenuCode.GDTexteAideObjects1.length = 0;
gdjs.MenuCode.GDTexteAideObjects2.length = 0;
gdjs.MenuCode.GDTexteAideObjects3.length = 0;
gdjs.MenuCode.GDHerosObjects1.length = 0;
gdjs.MenuCode.GDHerosObjects2.length = 0;
gdjs.MenuCode.GDHerosObjects3.length = 0;
gdjs.MenuCode.GDPlateformeObjects1.length = 0;
gdjs.MenuCode.GDPlateformeObjects2.length = 0;
gdjs.MenuCode.GDPlateformeObjects3.length = 0;
gdjs.MenuCode.GDMurTorcheObjects1.length = 0;
gdjs.MenuCode.GDMurTorcheObjects2.length = 0;
gdjs.MenuCode.GDMurTorcheObjects3.length = 0;
gdjs.MenuCode.GDMurFenetreObjects1.length = 0;
gdjs.MenuCode.GDMurFenetreObjects2.length = 0;
gdjs.MenuCode.GDMurFenetreObjects3.length = 0;
gdjs.MenuCode.GDPilierObjects1.length = 0;
gdjs.MenuCode.GDPilierObjects2.length = 0;
gdjs.MenuCode.GDPilierObjects3.length = 0;
gdjs.MenuCode.GDPanneauObjects1.length = 0;
gdjs.MenuCode.GDPanneauObjects2.length = 0;
gdjs.MenuCode.GDPanneauObjects3.length = 0;
gdjs.MenuCode.GDTexteJourObjects1.length = 0;
gdjs.MenuCode.GDTexteJourObjects2.length = 0;
gdjs.MenuCode.GDTexteJourObjects3.length = 0;
gdjs.MenuCode.GDBtnRecupObjects1.length = 0;
gdjs.MenuCode.GDBtnRecupObjects2.length = 0;
gdjs.MenuCode.GDBtnRecupObjects3.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects1.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects2.length = 0;
gdjs.MenuCode.GDBtnPubJourObjects3.length = 0;
gdjs.MenuCode.GDTexteRecupObjects1.length = 0;
gdjs.MenuCode.GDTexteRecupObjects2.length = 0;
gdjs.MenuCode.GDTexteRecupObjects3.length = 0;
gdjs.MenuCode.GDTextePubJourObjects1.length = 0;
gdjs.MenuCode.GDTextePubJourObjects2.length = 0;
gdjs.MenuCode.GDTextePubJourObjects3.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects1.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects2.length = 0;
gdjs.MenuCode.GDBtnSonOnObjects3.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects1.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects2.length = 0;
gdjs.MenuCode.GDBtnSonOffObjects3.length = 0;
gdjs.MenuCode.GDTexteMissionObjects1.length = 0;
gdjs.MenuCode.GDTexteMissionObjects2.length = 0;
gdjs.MenuCode.GDTexteMissionObjects3.length = 0;


return;

}

gdjs['MenuCode'] = gdjs.MenuCode;
