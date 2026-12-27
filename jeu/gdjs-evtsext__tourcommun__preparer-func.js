
if (typeof gdjs.evtsExt__TourCommun__Preparer !== "undefined") {
  gdjs.evtsExt__TourCommun__Preparer.registeredGdjsCallbacks.forEach(callback =>
    gdjs._unregisterCallback(callback)
  );
}

gdjs.evtsExt__TourCommun__Preparer = {};
gdjs.evtsExt__TourCommun__Preparer.idToCallbackMap = new Map();


gdjs.evtsExt__TourCommun__Preparer.userFunc0x1827c88 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
// === Outils communs : sauvegarde (compte CrazyGames ou navigateur), pubs, son, tailles d'écran, missions ===
if (gdjs.__TI) return; // une seule fois par lancement du jeu
const TI = gdjs.__TI = {
  // Basic Launch : CrazyGames interdit les pubs, donc aucun bouton pub. Mettre true pour le Full Launch.
  PUBS_ACTIVES: false,
  cloud: false, pub: false, playing: false, muet: false, lastRewarded: 0,
  sdk: () => (gdjs._crazyGamesExtension && gdjs._crazyGamesExtension.isSdkReady && window.CrazyGames) ? window.CrazyGames.SDK : null,
  // --- Sauvegarde ---
  read: (key) => {
    const s = TI.sdk();
    if (s) {
      try {
        const v = s.data.getItem(key);
        TI.cloud = true;
        if (v) return JSON.parse(v);
      } catch (e) {}
    }
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  },
  write: (key, obj) => {
    const txt = JSON.stringify(obj);
    if (TI.cloud && TI.sdk()) { try { TI.sdk().data.setItem(key, txt); return; } catch (e) {} }
    try { localStorage.setItem(key, txt); } catch (e) {}
  },
  load: (G) => {
    const s = TI.read('TourInfinie') || {};
    for (const k of ['Or', 'Record', 'Renaissances', 'Parties', 'Mission']) if (typeof s[k] === 'number' && isFinite(s[k])) G.get(k).setNumber(s[k]);
    if (s.Niv) for (const k in s.Niv) G.get('Niv').getChild(k).setNumber(Number(s.Niv[k]) || 0);
    TI.muet = !!s.Muet;
    TI.doigt = !!s.Doigt;
    G.get('Charge').setBoolean(true);
  },
  save: (G) => {
    const niv = {};
    for (const k of ['DoubleSaut', 'Dash', 'Aimant', 'Saut']) niv[k] = G.get('Niv').getChild(k).getAsNumber();
    const s = { Niv: niv, Muet: TI.muet, Doigt: TI.doigt };
    for (const k of ['Or', 'Record', 'Renaissances', 'Parties', 'Mission']) s[k] = G.get(k).getAsNumber();
    TI.write('TourInfinie', s);
  },
  // --- Son : le réglage mute de CrazyGames reste prioritaire (raison séparée) ---
  couper: (scene, raison, oui) => {
    const sm = scene.getGame().getSoundManager();
    if (sm.muteEverything) { if (oui) sm.muteEverything(raison); else sm.unmuteEverything(raison); }
    else sm.setGlobalVolume(oui || TI.muet ? 0 : 100);
  },
  // --- Début / fin de jeu pour CrazyGames ---
  gameplay: (oui) => {
    const s = TI.sdk();
    if (!s || TI.playing === oui) return;
    TI.playing = oui;
    try { if (oui) s.game.gameplayStart(); else s.game.gameplayStop(); } catch (e) {}
  },
  fete: () => { const s = TI.sdk(); if (s) try { s.game.happytime(); } catch (e) {} },
  // --- Pubs. fin(true) seulement si la pub a été vue jusqu'au bout ---
  pubsOk: () => {
    if (TI.pubsForcees !== undefined) return TI.pubsForcees; // pour les tests
    if (!TI.PUBS_ACTIVES || !TI.sdk()) return false;
    let t = 0; try { t = Number(localStorage.getItem('TourSansPub')) || 0; } catch (e) {}
    return Date.now() - t > 86400000;
  },
  sansPub: (oui) => { try { if (oui) localStorage.setItem('TourSansPub', String(Date.now())); else localStorage.removeItem('TourSansPub'); } catch (e) {} },
  ad: (scene, type, fin) => {
    const s = TI.sdk();
    if (!s || TI.pub || !TI.pubsOk()) { fin(false, 'none'); return; }
    TI.pub = true;
    let done = false, started = false;
    const end = (ok, code) => {
      if (done) return;
      done = true; TI.pub = false;
      TI.couper(scene, 'TourPub', false);
      if (ok && type === 'rewarded') TI.lastRewarded = Date.now();
      fin(ok, code);
    };
    setTimeout(() => { if (!started) end(false, 'timeout'); }, 8000);
    try {
      s.ad.requestAd(type, {
        adStarted: () => { started = true; if (done) return; TI.couper(scene, 'TourPub', true); TI.sansPub(false); },
        adFinished: () => end(true, ''),
        adError: (e) => {
          const code = String((e && e.code) || 'other');
          if (code.indexOf('adsDisabled') === 0 || code === 'adblock') TI.sansPub(true);
          end(false, code);
        },
      });
    } catch (e) { end(false, 'other'); }
  },
  // --- Appareil ---
  mobile: () => {
    if (TI.tactile) return true;
    const s = TI.sdk();
    try { if (s) { const t = s.user.systemInfo.device.type; return t === 'mobile' || t === 'tablet'; } } catch (e) {}
    return gdjs.evtTools.common.isMobile();
  },
  // --- Cadrage : le jeu reste centré et entier quelle que soit la forme de l'écran ---
  cadre: (scene) => {
    const g = scene.getGame(), W = g.getGameResolutionWidth(), H = g.getGameResolutionHeight();
    const z = Math.min(1, W / 1280, H / 720);
    const ui = scene.getLayer('UI');
    ui.setCameraZoom(z); ui.setCameraX(640); ui.setCameraY(360);
    scene.getLayer('').setCameraZoom(z);
    // La souris compte aussi comme un "toucher" (identifiant 1) : on l'ignore
    const souris = gdjs.InputManager.MOUSE_TOUCH_ID || 1;
    if (g.getInputManager().getAllTouchIdentifiers().some((id) => id !== souris)) TI.tactile = true;
    const pad = TI.mobile() ? 36 : 0;
    return { z, g: 640 - W / 2 / z + pad, d: 640 + W / 2 / z - pad, h: 360 - H / 2 / z, b: 360 + H / 2 / z, pad };
  },
  // --- Bouton son + touche M (à appeler à chaque image) ---
  son: (scene, C, clic) => {
    const on = (scene.getObjects('BtnSonOn') || [])[0], off = (scene.getObjects('BtnSonOff') || [])[0];
    if (!on || !off) return false;
    for (const b of [on, off]) { b.setX(C.d - 76); b.setY(C.h + 18); }
    const x = gdjs.evtTools.input.getCursorX(scene, 'UI', 0), y = gdjs.evtTools.input.getCursorY(scene, 'UI', 0);
    const dessus = on.insideObject(x, y);
    const m = gdjs.evtTools.input.isKeyPressed(scene, 'm');
    const pris = clic && dessus;
    if (pris || (m && !TI.prevM)) { TI.muet = !TI.muet; TI.save(scene.getGame().getVariables()); }
    TI.prevM = m;
    if (scene.__muet !== TI.muet) { scene.__muet = TI.muet; TI.couper(scene, 'TourMuet', TI.muet); }
    on.hide(TI.muet); off.hide(!TI.muet);
    return pris;
  },
  // --- Réglages : bouton engrenage et fenêtre (son, déplacement sur mobile). Le jeu est en pause quand elle est ouverte ---
  doigt: false,
  reglages: (scene, C) => {
    const g = scene.getGame(), toile = g.getRenderer().getCanvas();
    if (!toile) return;
    let E = TI.regl;
    if (!E) {
      E = TI.regl = {};
      const police = 'font-family:"' + g.getFontManager().getFontFamily('BubbleRoundBlack.ttf') + '",sans-serif;';
      const st = document.createElement('style');
      st.textContent = '.te-roue,.te-fond button{' + police + 'color:#fff;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
        + '.te-roue{position:fixed;z-index:5;padding:0;border:0;background:none}.te-roue svg{display:block;width:100%;height:100%}'
        + '.te-fond{position:fixed;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(20,8,40,.6);' + police + 'color:#fff;text-align:center}'
        + '.te-fond[hidden],.te-roue[hidden]{display:none}'
        + '.te-boite{box-sizing:border-box;width:min(540px,92vw);max-height:96vh;overflow:auto;padding:clamp(10px,3.4vh,26px);border:4px solid #1d0f3d;border-radius:22px;background:linear-gradient(#5b3fa0,#38226f)}'
        + '.te-boite h2{margin:0 0 clamp(6px,2.4vh,18px);font-size:clamp(20px,6vh,34px);font-weight:400}'
        + '.te-boite p{margin:0 0 6px;font-size:clamp(13px,3.8vh,19px)}'
        + '.te-choix{display:flex;gap:10px;margin-bottom:clamp(8px,2.8vh,20px)}'
        + '.te-fond button{flex:1;min-height:44px;padding:8px;border:3px solid #1d0f3d;border-radius:14px;background:#2d5fc4;font-size:clamp(15px,4.2vh,21px)}'
        + '.te-fond button[aria-pressed=false]{background:#4a4260;color:#cfc6e4}'
        + '.te-fond button[aria-pressed=true]{background:#2f9e44;box-shadow:0 0 0 3px #ffd63c}'
        + '.te-fond .te-ok{width:100%}'
        + '.te-roue:focus-visible,.te-fond button:focus-visible{outline:3px solid #fff;outline-offset:2px}';
      document.head.appendChild(st);
      const dents = [0, 45, 90, 135].map((a) => '<rect x="27" y="11" width="10" height="42" rx="3" transform="rotate(' + a + ' 32 32)"/>').join('');
      E.roue = document.createElement('button');
      E.roue.type = 'button'; E.roue.className = 'te-roue'; E.roue.setAttribute('aria-label', 'Settings');
      E.roue.innerHTML = '<svg viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="14" fill="#4a2f8f" stroke="#1d0f3d" stroke-width="5"/><g fill="#fff">' + dents + '<circle cx="32" cy="32" r="15"/></g><circle cx="32" cy="32" r="7" fill="#4a2f8f"/></svg>';
      E.fond = document.createElement('div');
      E.fond.className = 'te-fond'; E.fond.hidden = true;
      E.fond.setAttribute('role', 'dialog'); E.fond.setAttribute('aria-modal', 'true'); E.fond.setAttribute('aria-label', 'Settings');
      E.fond.innerHTML = '<div class="te-boite"><h2>SETTINGS</h2>'
        + '<p>Move on phone and tablet</p><div class="te-choix"><button type="button" data-doigt="0">ARROWS</button><button type="button" data-doigt="1">SLIDE FINGER</button></div>'
        + '<p>Sound</p><div class="te-choix"><button type="button" data-muet="0">ON</button><button type="button" data-muet="1">OFF</button></div>'
        + '<button type="button" class="te-ok">OK</button></div>';
      document.body.append(E.roue, E.fond);
      const montrer = () => {
        for (const b of E.fond.querySelectorAll('[data-doigt]')) b.setAttribute('aria-pressed', String((b.dataset.doigt === '1') === TI.doigt));
        for (const b of E.fond.querySelectorAll('[data-muet]')) b.setAttribute('aria-pressed', String((b.dataset.muet === '1') === TI.muet));
      };
      const fermer = () => { E.fond.hidden = true; g.pause(false); g.getRenderer().getCanvas().focus(); };
      E.roue.addEventListener('click', () => {
        if (TI.pub) return;
        montrer(); E.fond.hidden = false; g.pause(true);
        g.getInputManager().clearAllPressedKeys && g.getInputManager().clearAllPressedKeys();
        E.fond.querySelector('.te-ok').focus();
      });
      E.fond.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (e.target === E.fond || (b && b.classList.contains('te-ok'))) { fermer(); return; }
        if (!b) return;
        if (b.dataset.doigt) TI.doigt = b.dataset.doigt === '1';
        if (b.dataset.muet) TI.muet = b.dataset.muet === '1'; // appliqué par TI.son dès la reprise
        TI.save(g.getVariables()); montrer();
      });
      E.fond.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
    }
    // L'engrenage suit le bouton son (coordonnées du calque UI vers la page)
    const r = toile.getBoundingClientRect(), k = r.width / g.getGameResolutionWidth() * C.z;
    const x = r.left + r.width / 2 + (C.d - 76 - 66 - 640) * k, y = r.top + r.height / 2 + (C.h + 18 - 360) * k;
    const pos = [x, y, 58 * k].map((v) => Math.round(v)).join();
    if (E.pos !== pos) { E.pos = pos; E.roue.style.left = Math.round(x) + 'px'; E.roue.style.top = Math.round(y) + 'px'; E.roue.style.width = E.roue.style.height = Math.round(58 * k) + 'px'; }
  },
  // --- Missions, l'une après l'autre ---
  mission: (i) => {
    const L = [['h', 10, 20], ['coins', 8, 30], ['rebonds', 2, 40], ['h', 30, 50], ['coins', 25, 70], ['h', 50, 100],
      ['planches', 3, 110], ['rebonds', 6, 130], ['h', 80, 160], ['coins', 60, 200], ['h', 120, 260], ['h', 150, 350]];
    const m = L[i] || ['h', 150 + 50 * (i - L.length + 1), 350 + 50 * (i - L.length + 1)];
    const t = { h: 'Reach ' + m[1] + ' m', coins: 'Get ' + m[1] + ' coins in one run', rebonds: 'Bounce on ' + m[1] + ' mushrooms', planches: 'Break ' + m[1] + ' wood planks' }[m[0]];
    return { cle: m[0], but: m[1], or: m[2], texte: t };
  },
};
// Page : pas de sélection ni de menu au toucher long, pas de défilement avec les flèches / espace
try {
  const st = document.createElement('style');
  st.textContent = 'body,canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}';
  document.head.appendChild(st);
  window.addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) e.preventDefault(); }, { passive: false });
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  // iOS : relance le son après une interruption
  const relance = () => { try { if (window.Howler && Howler.ctx && Howler.ctx.state !== 'running') Howler.ctx.resume(); } catch (e) {} };
  window.addEventListener('touchend', relance); window.addEventListener('click', relance);
} catch (e) {}
};
gdjs.evtsExt__TourCommun__Preparer.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__TourCommun__Preparer.userFunc0x1827c88(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__TourCommun__Preparer.func = function(runtimeScene, parentEventsFunctionContext) {
let scopeInstanceContainer = null;
var eventsFunctionContext = {
  _objectsMap: {
},
  _objectArraysMap: {
},
  _behaviorNamesMap: {
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("TourCommun"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("TourCommun"),
  localVariables: [],
  getObjects: function(objectName) {
    return eventsFunctionContext._objectArraysMap[objectName] || [];
  },
  getObjectsLists: function(objectName) {
    return eventsFunctionContext._objectsMap[objectName] || null;
  },
  getBehaviorName: function(behaviorName) {
    return eventsFunctionContext._behaviorNamesMap[behaviorName] || behaviorName;
  },
  createObject: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    if (objectsList) {
      const object = parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
        parentEventsFunctionContext.createObject(objectsList.firstKey()) :
        runtimeScene.createObject(objectsList.firstKey());
      if (object) {
        objectsList.get(objectsList.firstKey()).push(object);
        if (!(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName))) {
          eventsFunctionContext._objectArraysMap[objectName].push(object);
        }
      }
      return object;
    }
    return null;
  },
  getInstancesCountOnScene: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    let count = 0;
    if (objectsList) {
      for(const objectName in objectsList.items)
        count += parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
parentEventsFunctionContext.getInstancesCountOnScene(objectName) :
        runtimeScene.getInstancesCountOnScene(objectName);
    }
    return count;
  },
  getLayer: function(layerName) {
    return runtimeScene.getLayer(layerName);
  },
  getArgument: function(argName) {
    return "";
  },
  getOnceTriggers: function() { return runtimeScene.getOnceTriggers(); }
};


gdjs.evtsExt__TourCommun__Preparer.eventsList0(runtimeScene, eventsFunctionContext);


return;
}

gdjs.evtsExt__TourCommun__Preparer.registeredGdjsCallbacks = [];