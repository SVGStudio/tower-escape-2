
if (typeof gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner !== "undefined") {
  gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.registeredGdjsCallbacks.forEach(callback =>
    gdjs._unregisterCallback(callback)
  );
}

gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner = {};
gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.idToCallbackMap = new Map();


gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.userFunc0x1f34d80 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const logger = new gdjs.Logger("CrazyGames SDK");
const bannerName = eventsFunctionContext.getArgument("BannerName");
const positionX = eventsFunctionContext.getArgument("PositionX");
const positionY = eventsFunctionContext.getArgument("PositionY");
const width = eventsFunctionContext.getArgument("Width");
const height = eventsFunctionContext.getArgument("Height");

// Create a container for the banner if needed.
// x, y coordinates are from the top left of the screen.
let container = document.getElementById(bannerName);
if (container === null) {
    container = document.createElement('div');
    container.id = bannerName;
    const body = document.getElementsByTagName("body")[0];
    // Insert the new container in first position in the body
    body.insertBefore(container, body.firstChild);
}
container.setAttribute("style", "pointer-events: none; position:fixed; z-index:1; width: " + width + "px; height: " + height + "px;left:" + positionX + "px; top:" + positionY + "px;");

(async () => {
    try {
        await CrazyGames.SDK.banner.requestResponsiveBanner(bannerName);
    } catch (error) {
        logger.error("Error on request responsive banner.", error);
        gdjs._crazyGamesExtension.setLastError(error);
    }
    eventsFunctionContext.task.resolve();
})();
};
gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.userFunc0x1f34d80(runtimeScene, eventsFunctionContext);

}


};gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.eventsList1 = function(runtimeScene, eventsFunctionContext) {

{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = !(gdjs.evtsExt__CrazyGamesAdApi__IsSDKLoaded.func(runtimeScene, eventsFunctionContext));
if (isConditionTrue_0) {
{gdjs.evtTools.common.resolveAsyncEventsFunction(eventsFunctionContext);
}
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtsExt__CrazyGamesAdApi__IsSDKLoaded.func(runtimeScene, eventsFunctionContext);
if (isConditionTrue_0) {

{ //Subevents
gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.eventsList0(runtimeScene, eventsFunctionContext);} //End of subevents
}

}


};

gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.func = function(runtimeScene, BannerName, PositionX, PositionY, Width, Height, parentEventsFunctionContext) {
let scopeInstanceContainer = null;
var eventsFunctionContext = {
  task: new gdjs.ManuallyResolvableTask(),
  _objectsMap: {
},
  _objectArraysMap: {
},
  _behaviorNamesMap: {
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("CrazyGamesAdApi"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("CrazyGamesAdApi"),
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
if (argName === "BannerName") return BannerName;
if (argName === "PositionX") return PositionX;
if (argName === "PositionY") return PositionY;
if (argName === "Width") return Width;
if (argName === "Height") return Height;
    return "";
  },
  getOnceTriggers: function() { return runtimeScene.getOnceTriggers(); }
};


gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.eventsList1(runtimeScene, eventsFunctionContext);


return eventsFunctionContext.task
}

gdjs.evtsExt__CrazyGamesAdApi__DisplayResponsiveBanner.registeredGdjsCallbacks = [];