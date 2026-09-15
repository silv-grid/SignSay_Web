import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { letterDefinitions } from "../src/lib/constants/lessons";
import { wordDefinitions } from "../src/lib/constants/word-lessons";
test("every bundled demonstration exists with exact filename case", () => {
  for(const definition of [...Object.values(letterDefinitions), ...Object.values(wordDefinitions)]) {
    for(const source of [definition.imageSrc,definition.videoSrc]) {
      if(!source || !source.startsWith("/")) continue;
      let directory = path.resolve("public");
      for(const segment of decodeURIComponent(source).slice(1).split("/")) {
        assert.ok(readdirSync(directory).includes(segment), source);
        directory = path.join(directory,segment);
      }
    }
  }
});
