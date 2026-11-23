const assert = require("node:assert/strict");
const caseConverter = require("./index");

const test = "hello free Code Camp!"

assert.strictEqual(
  caseConverter.getUpperCase(test),
  "HELLO FREE CODE CAMP!",
);


assert.strictEqual(
  caseConverter.getLowerCase(test),
  "hello free code camp!",
);


assert.strictEqual(
  caseConverter.getProperCase("hello free Code Camp!"),
  "Hello Free Code Camp!",
);


assert.strictEqual(
  caseConverter.getSentenceCase("hello free Code Camp!"),
  "Hello free code camp!",
);
