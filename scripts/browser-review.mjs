import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.REVIEW_URL || "http://127.0.0.1:4330";
const browser = await chromium.launch({channel:"chrome", headless:true});
const context = await browser.newContext({viewport:{width:390,height:844}, reducedMotion:"reduce"});
const page = await context.newPage();
const errors=[];
page.on("pageerror", error=>errors.push(error.message));
await mkdir("docs/screenshots",{recursive:true});
try {
 await page.goto(base+"/learner");
 await page.getByRole("dialog").waitFor();
 await page.getByLabel("Your first name").fill("Alex");
 await page.getByRole("button",{name:"Get Started",exact:true}).click();
 await page.getByRole("heading",{name:"Alex",exact:true}).waitFor();
 await page.screenshot({path:"docs/screenshots/home-phone.png",fullPage:true});
 for(const [route,name] of [["/learner/learn","lessons"],["/learner/learn/the-alphabet","alphabet"],["/learner/learn/the-alphabet/1-1","letter"],["/learner/profile","profile"],["/learner/profile/notifications","activity"],["/learner/learn/certifications","certificates"],["/mentor","mentor"],["/organization/learners","sample-learners"]]) {
  await page.goto(base+route); await page.waitForTimeout(350);
  assert.equal(await page.locator("body").innerText().then(t=>t.includes("Application error")),false,route);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+" overflows");
  if (["lessons","alphabet","letter","profile"].includes(name)) await page.screenshot({path:`docs/screenshots/${name}-phone.png`,fullPage:true});
 }
 await page.goto(base+"/learner/learn/the-alphabet/1-1");
 await page.goto(base+"/learner/guide");
 await page.getByRole("heading",{name:"A sign at a time."}).waitFor();
 await page.getByLabel("Find a sign").fill("hello");
 await page.getByRole("button",{name:"HELLO",exact:true}).click();
 assert.equal(await page.locator("video").count(),1);
 await page.locator("video").evaluate(async video=>{await video.play();video.pause();});
 await page.getByLabel("Find a sign").fill("missing-sign-xyz");
 await page.getByRole("heading",{name:"No matching signs"}).waitFor();
 await page.getByRole("button",{name:"Clear filters"}).click();
 await page.getByRole("status").filter({hasText:"132 signs found"}).waitFor();
 await page.getByRole("button",{name:"A",exact:true}).click();
 await page.locator("article img").evaluate(image=>image.decode());
 for(const width of [320,768,1440]) {
  await page.setViewportSize({width,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,"guide overflow "+width);
  if(width===1440)await page.screenshot({path:"docs/screenshots/guide-desktop.png",fullPage:true});
 }
 await page.goto(base+"/learner");await page.screenshot({path:"docs/screenshots/home-desktop.png",fullPage:true});
 const missing=await page.goto(base+"/unknown-page");assert.equal(missing.status(),404);
 await page.getByRole("heading",{name:"That page is not here."}).waitFor();
 console.log("ERRORS",errors);
 assert.deepEqual(errors,[]);
 console.log("Route, hydration, onboarding, phone overflow checks passed.");
} finally { await browser.close(); }
