import test from "node:test";
import assert from "node:assert/strict";
import { localRead, localWrite, readLocalJson, resetAllLocalData, resetDamagedData, retryLocalWrites, storageNotice } from "../src/lib/local-storage";
test("failed writes stay available, corruption is preserved, and resets affect only SignSay",()=>{
  const values=new Map<string,string>(); let denied=false;
  const storage={ get length(){return values.size;},key:(index:number)=>[...values.keys()][index]??null,getItem:(key:string)=>{if(denied)throw Error("denied");return values.get(key)??null;},setItem:(key:string,value:string)=>{if(denied)throw Error("full");values.set(key,value);},removeItem:(key:string)=>{if(denied)throw Error("denied");values.delete(key);} };
  Object.defineProperty(globalThis,"window",{configurable:true,value:{localStorage:storage,sessionStorage:storage}});
  Object.defineProperty(globalThis,"document",{configurable:true,value:{cookie:""}});
  try {
    assert.equal(localWrite("signsay_example","old"),true);
    denied=true;
    assert.equal(localWrite("signsay_example","new"),false);
    assert.equal(localRead("signsay_example"),"new"); assert.match(storageNotice(),/only in this tab/);
    denied=false;retryLocalWrites();assert.equal(values.get("signsay_example"),"new");assert.equal(storageNotice(),"");
    values.set("signsay_broken","{invalid");
    assert.equal(readLocalJson("signsay_broken",(value):value is string=>typeof value==="string"),null);
    assert.equal(localWrite("signsay_broken",JSON.stringify("replacement")),false);
    assert.equal(values.get("signsay_broken"),"{invalid");assert.match(storageNotice(),/preserved/);
    assert.equal(resetDamagedData(),true);assert.equal(values.has("signsay_broken"),false);
    values.set("unrelated_project","keep");assert.equal(resetAllLocalData(),true);
    assert.equal(values.get("unrelated_project"),"keep");assert.equal(values.has("signsay_example"),false);
    assert.throws(()=>localWrite("unrelated_project","no"));
  } finally {Reflect.deleteProperty(globalThis,"window");Reflect.deleteProperty(globalThis,"document");}
});
