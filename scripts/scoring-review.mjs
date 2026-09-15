import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
await context.addInitScript(()=>{
 localStorage.setItem("signsay_user_profile",JSON.stringify({name:"Review",fullName:"Review",role:"Learner",memberSince:"2026-09-16T00:00:00Z"}));
 window.motion=false;
 navigator.mediaDevices.getUserMedia=async()=>{
  const canvas=document.createElement("canvas");canvas.width=320;canvas.height=240;const ctx=canvas.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,320,240);
  const stream=canvas.captureStream(15);
  if(window.motion){let step=0;const timer=setInterval(()=>{ctx.fillStyle=step++%2?"black":"white";ctx.fillRect(0,0,320,240);if(step>14)clearInterval(timer);},200);}
  return stream;
 };
});
const page=await context.newPage();const errors=[];page.on("pageerror",error=>errors.push(error.message));let wrong=true;
await page.route("**/api/ai/analyze",async route=>{
 const {expectedSign}=route.request().postDataJSON();const top={class:wrong?"WRONG":expectedSign,confidence:.99,class_id:0,detection_id:"fixture",x:0,y:0,width:0,height:0};
 await route.fulfill({json:{success:true,timestamp:new Date().toISOString(),predictions:[top],topPrediction:top,isMatch:!wrong}});
});
await page.route("**/api/ai/analyze-sequence",async route=>{
 const {expectedSign,frames}=route.request().postDataJSON();assert.ok(frames.length>0);const top={class:expectedSign,confidence:.92,class_id:0,detection_id:"fixture",x:0,y:0,width:0,height:0};
 await route.fulfill({json:{success:true,timestamp:new Date().toISOString(),predictions:[top],topPrediction:top,isMatch:true}});
});
async function manualAttempt(){
 await page.getByText("Show your sign when ready",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Stop recording",exact:true}).click();
 await page.getByRole("button",{name:"Start recording",exact:true}).click();
 await page.getByText("REC 1s",{exact:true}).first().waitFor({timeout:12000});
 await page.getByRole("button",{name:"Stop recording",exact:true}).click();
}
try{
 await page.goto("http://127.0.0.1:4330/learner/learn/the-alphabet/1-1");
 await page.getByRole("button",{name:"Start Practice",exact:true}).click();
 await manualAttempt();await page.getByRole("heading",{name:"Keep Practicing!"}).waitFor();
 assert.equal(await page.getByRole("button",{name:"Next Letter",exact:true}).count(),0);
 let saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("signsay_lesson_progress")));
 assert.equal(saved.subLessons["1-1"].letterScores.A.bestConfidence,0);
 assert.deepEqual(saved.subLessons["1-1"].lettersCompleted,[]);
 wrong=false;await page.getByRole("button",{name:/Try Again/}).click();
 await manualAttempt();await page.getByRole("heading",{name:"Great Job!"}).waitFor();
 saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("signsay_lesson_progress")));
 assert.equal(saved.subLessons["1-1"].letterScores.A.bestConfidence,.99);
 await page.getByRole("button",{name:"Next Letter",exact:true}).click();
 await page.getByRole("heading",{name:"Letter E",exact:true}).waitFor();
 await page.reload();await page.getByRole("heading",{name:"Letter E",exact:true}).waitFor();
 saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("signsay_lesson_progress")));
 assert.equal(saved.subLessons["1-1"].letterScores.A.bestConfidence,.99);
 await page.goto("http://127.0.0.1:4330/learner/learn/fsl-words/2-1");
 await page.evaluate(()=>window.motion=true);
 await page.getByRole("button",{name:"Start Practice",exact:true}).click();
 await page.getByRole("heading",{name:"Great Job!"}).waitFor({timeout:20000});
 const words=await page.evaluate(()=>JSON.parse(localStorage.getItem("signsay_word_lesson_progress")));
 assert.ok(words, "word progress was persisted");
 const scores=Object.values(words.subLessons["2-1"].letterScores);
 assert.equal(scores.length,1);assert.equal(scores[0].bestConfidence,.92);
 await page.evaluate(()=>{
  const progress=JSON.parse(localStorage.getItem("signsay_lesson_progress"));
  progress.subLessons["1-1"].currentStep="assessment-intro";
  progress.subLessons["1-1"].status="in-progress";
  localStorage.setItem("signsay_lesson_progress",JSON.stringify(progress));
 });
 await page.goto("http://127.0.0.1:4330/learner/learn/the-alphabet/1-1");
 await page.evaluate(()=>window.motion=true);
 await page.getByRole("button",{name:"Begin Assessment",exact:true}).click();
 for(let index=0;index<5;index++){
  await page.getByRole("heading",{name:"Great Job!"}).waitFor({timeout:20000});
  await page.getByRole("button",{name:index===4?"See Results":"Next Letter",exact:true}).click();
 }
 await page.getByRole("heading",{name:"Passed!",exact:true}).waitFor();
 saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("signsay_lesson_progress")));
 assert.equal(saved.subLessons["1-1"].status,"completed");
 assert.equal(saved.subLessons["1-2"].status,"available");
 assert.equal(saved.subLessons["1-1"].assessmentScore,.99);
 await page.reload();await page.getByRole("heading",{name:/Sub-lesson 1.1 Complete/}).waitFor();
 assert.deepEqual(errors,[]);
 console.log("Browser scoring: confident wrong alphabet sign cannot pass; matching retry persists and advances; automatic word capture saves to the word store.");
} finally {await browser.close();}
