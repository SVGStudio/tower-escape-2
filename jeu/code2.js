gdjs.DemarrageCode = {};
gdjs.DemarrageCode.localVariables = [];
gdjs.DemarrageCode.idToCallbackMap = new Map();
gdjs.DemarrageCode.GDTexteChargementObjects1= [];
gdjs.DemarrageCode.GDTexteChargementObjects2= [];


gdjs.DemarrageCode.asyncCallback19937700 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs.DemarrageCode.localVariables);
gdjs.DemarrageCode.localVariables.length = 0;
}
gdjs.DemarrageCode.idToCallbackMap.set(19937700, gdjs.DemarrageCode.asyncCallback19937700);
gdjs.DemarrageCode.eventsList0 = function(runtimeScene) {

{


{
{
const asyncObjectsList = new gdjs.LongLivedObjectsList();
asyncObjectsList.backupLocalVariablesContainers(gdjs.DemarrageCode.localVariables);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtsExt__CrazyGamesAdApi__LoadSDK.func(runtimeScene, null), (runtimeScene) => (gdjs.DemarrageCode.asyncCallback19937700(runtimeScene, asyncObjectsList)), 19937700, asyncObjectsList);
}
}

}


};gdjs.DemarrageCode.userFunc0x1b6dbe0 = function GDJSInlineCode(runtimeScene) {
"use strict";
const TI = gdjs.__TI;
const B = runtimeScene.__B || (runtimeScene.__B = { t0: Date.now() });
TI.cadre(runtimeScene);
const cg = gdjs._crazyGamesExtension;
const pret = !!TI.sdk() || (cg && cg.lastErrorDescription) || Date.now() - B.t0 > 4000;
if (pret && !B.ok) {
  B.ok = true;
  const G = runtimeScene.getGame().getVariables();
  TI.load(G);
  const nouveau = G.get('Parties').getAsNumber() === 0;
  gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, nouveau ? 'Tour' : 'Menu', true);
}
};
gdjs.DemarrageCode.eventsList1 = function(runtimeScene) {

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


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.runtimeScene.sceneJustBegins(runtimeScene);
if (isConditionTrue_0) {

{ //Subevents
gdjs.DemarrageCode.eventsList0(runtimeScene);} //End of subevents
}

}


{


gdjs.DemarrageCode.userFunc0x1b6dbe0(runtimeScene);

}


};

gdjs.DemarrageCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs.DemarrageCode.GDTexteChargementObjects1.length = 0;
gdjs.DemarrageCode.GDTexteChargementObjects2.length = 0;

gdjs.DemarrageCode.eventsList1(runtimeScene);
gdjs.DemarrageCode.GDTexteChargementObjects1.length = 0;
gdjs.DemarrageCode.GDTexteChargementObjects2.length = 0;


return;

}

gdjs['DemarrageCode'] = gdjs.DemarrageCode;
