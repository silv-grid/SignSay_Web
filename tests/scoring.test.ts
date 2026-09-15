import test from "node:test";
import assert from "node:assert/strict";
import { matchedScore, passesAttempt, assessmentAverage } from "../src/lib/assessment-scoring";
test("a confident wrong sign cannot pass or raise assessment scores", () => {
  assert.equal(matchedScore({ confidence: 0.99, isMatch: false }), 0);
  assert.equal(passesAttempt({ confidence: 0.99, isMatch: false }), false);
  assert.equal(passesAttempt({ confidence: 0.74, isMatch: true }), false);
  assert.equal(passesAttempt({ confidence: 0.75, isMatch: true }), true);
  assert.equal(matchedScore({ confidence: 1, isMatch: true, isVisualOnly: true }), 0);
  assert.equal(matchedScore({ confidence: NaN, isMatch: true }), 0);
  assert.equal(assessmentAverage({ A: 0.9, B: 0 }, ["A", "B"]), 0.45);
  assert.equal(assessmentAverage({ A: 0.9, B: 0 }, ["A"]), 0.9);
  assert.equal(assessmentAverage({}, []), 0);
});
