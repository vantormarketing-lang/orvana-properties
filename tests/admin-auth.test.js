import test from "node:test";
import assert from "node:assert/strict";
import {constantTimeEqual} from "../functions/_lib/admin-auth.js";

test("constantTimeEqual accepts matching credential hashes",()=>{
  assert.equal(constantTimeEqual("a".repeat(64),"a".repeat(64)),true);
});

test("constantTimeEqual rejects mismatched hashes and lengths",()=>{
  assert.equal(constantTimeEqual("a".repeat(64),"b".repeat(64)),false);
  assert.equal(constantTimeEqual("abc","abcd"),false);
  assert.equal(constantTimeEqual("",""),true);
});
