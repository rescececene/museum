import*as e from"./deok_plan.js?v=20db454545";const a=(o,t)=>e.actAt(o,t)||(e.isDeok(o,t)&&!e.inRoom(o,t)&&e.depth(o,t)<.25?"yaho":null);export{a as deokAct};
