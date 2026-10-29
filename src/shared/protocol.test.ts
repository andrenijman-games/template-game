import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELD, parseClientMsg } from "./protocol.ts";

test("moves are kept on the field", () => {
  assert.deepEqual(parseClientMsg('{"t":"move","x":-5,"y":9999}'), { t: "move", x: 0, y: FIELD.height });
});

test("names are cleaned and capped", () => {
  assert.deepEqual(parseClientMsg('{"t":"hello","name":"<b>Ana</b> the very long name"}'), { t: "hello", name: "bAnab the very l" });
  assert.deepEqual(parseClientMsg('{"t":"hello","name":"<>"}'), { t: "hello", name: "player" });
});

test("anything else is refused", () => {
  for (const raw of ["", "nope", "null", '{"t":"move","x":"1","y":2}', '{"t":"teleport"}', "x".repeat(600)]) {
    assert.equal(parseClientMsg(raw), null, raw);
  }
});
