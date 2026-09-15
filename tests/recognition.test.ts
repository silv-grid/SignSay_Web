import test from "node:test";
import assert from "node:assert/strict";
import { frameSequence, imageFrame, predictionsFrom, resultFor, sequencePrediction, serviceUrl, signName } from "../src/lib/recognition";
const png="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aJ9sAAAAASUVORK5CYII=";
test("camera payloads are bounded and require supported image bytes",()=>{
  assert.ok(imageFrame(png).startsWith("iVBOR"));
  assert.deepEqual(frameSequence([png]),[png]);
  for(const invalid of [null,42,"hello",Buffer.from("not an image").toString("base64"),"a".repeat(700001)]) assert.throws(()=>imageFrame(invalid));
  assert.throws(()=>frameSequence([])); assert.throws(()=>frameSequence(Array(61).fill(png)));
  assert.equal(signName(" a "),"A"); assert.throws(()=>signName(" "));
});
test("only HTTPS or loopback HTTP services are accepted without URL credentials",()=>{
  assert.ok(serviceUrl("http://127.0.0.1:8000")); assert.ok(serviceUrl("https://example.com"));
  for(const invalid of [undefined,"bad","http://example.com","https://user:secret@example.com"]) assert.equal(serviceUrl(invalid),null);
});
test("malformed or failed provider output cannot become a successful assessment",()=>{
  for(const invalid of [{},{predictions:[{class:"A",confidence:2}]},{predictions:[null]},[{}],{predictions:[{class:" ",confidence:.8}]}]) assert.throws(()=>predictionsFrom(invalid));
  assert.throws(()=>sequencePrediction({success:false,error:"offline"}));
  assert.throws(()=>sequencePrediction({success:true,label:"A",confidence:"0.9"}));
  const predictions=predictionsFrom({predictions:[{class:"B",confidence:.9},{class:"A",confidence:.7}]});
  assert.equal(resultFor(predictions,"A").isMatch,false);
  assert.equal(resultFor(sequencePrediction({success:true,label:" a ",confidence:.92}),"A").isMatch,true);
  assert.equal(resultFor([],"A").topPrediction,null);
});
