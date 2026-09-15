import { createServer } from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
let mode="valid", received=0;
const fixture=createServer(async(req,res)=>{
 let body="";for await(const chunk of req)body+=chunk;received++;
 res.setHeader("Content-Type","application/json");
 if(mode==="down"){res.statusCode=503;res.end("{}");return;}
 if(mode==="malformed"){res.end('{"predictions":[{"class":"A","confidence":9}]}');return;}
 if(req.url.startsWith("/predict")){assert.ok(JSON.parse(body).frames[0].startsWith("data:image/"));res.end(JSON.stringify({success:true,label:"HELLO",confidence:.91}));return;}
 if(req.url.startsWith("/detect-hands")){assert.ok(JSON.parse(body).frame);res.end(JSON.stringify({hands_detected:true}));return;}
 res.end(JSON.stringify({predictions:[{class:"B",confidence:.99}]}));
});
await new Promise(resolve=>fixture.listen(4331,"127.0.0.1",resolve));
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port","4332"],{env:{...process.env,ROBOFLOW_API_KEY:"local-fixture-not-a-secret",ROBOFLOW_MODEL_URL:"http://127.0.0.1:4331/model",SIGNSAY_ENGINE_URL:"http://127.0.0.1:4331"},stdio:"inherit"});
const root="http://127.0.0.1:4332";
const image="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q==";
async function post(route,body,headers={}){return fetch(root+"/api/ai/"+route,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body)});}
try{
 for(let i=0;i<80;i++){try{if((await fetch(root+"/api/ai/analyze")).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
 let response=await post("analyze",{expectedSign:"A",imageBase64:image});assert.equal(response.status,200);assert.equal((await response.json()).isMatch,false);
 const before=received;response=await post("analyze",{expectedSign:"A",imageBase64:"not-an-image"});assert.equal(response.status,400);assert.equal(received,before);
 response=await post("analyze",{expectedSign:"A",imageBase64:image},{Origin:"https://unrelated.example"});assert.equal(response.status,403);
 response=await post("analyze",{expectedSign:"A",imageBase64:image},{Origin:"null"});assert.equal(response.status,403);
 mode="malformed";assert.equal((await post("analyze",{expectedSign:"A",imageBase64:image})).status,502);
 mode="down";assert.equal((await post("analyze",{expectedSign:"A",imageBase64:image})).status,503);
 mode="valid";response=await post("analyze-sequence",{expectedSign:"hello",frames:[image]});assert.equal(response.status,200);assert.equal((await response.json()).isMatch,true);
 response=await post("detect-hands",{frame:image});assert.deepEqual(await response.json(),{hands_detected:true});
 console.log("Production API: mismatch, malformed input/output, unavailable provider, origin rejection, sequence and hand contracts passed with a local fixture.");
}finally{child.kill();await new Promise(resolve=>fixture.close(resolve));}
