import test from "node:test";
import assert from "node:assert/strict";
import {parseNumeric,MAX_MONEY,MAX_AREA_SQM,MAX_SMALLINT} from "../functions/_lib/validation.js";

test("money accepts valid non-negative values within numeric(14,2)",()=>{
  assert.equal(parseNumeric("125000.50",MAX_MONEY),125000.5);
  assert.equal(parseNumeric("0",MAX_MONEY),0);
  assert.equal(parseNumeric("",MAX_MONEY),null);
  assert.equal(parseNumeric(MAX_MONEY,MAX_MONEY),MAX_MONEY);
});

test("money rejects overflow, negative, excessive precision and non-numeric values",()=>{
  assert.ok(Number.isNaN(parseNumeric("1000000000000",MAX_MONEY)));
  assert.ok(Number.isNaN(parseNumeric("-1",MAX_MONEY)));
  assert.ok(Number.isNaN(parseNumeric("12.345",MAX_MONEY)));
  assert.ok(Number.isNaN(parseNumeric("not-a-number",MAX_MONEY)));
});

test("area respects numeric(10,2) and must be positive",()=>{
  assert.equal(parseNumeric("85.25",MAX_AREA_SQM,{minExclusive:true}),85.25);
  assert.ok(Number.isNaN(parseNumeric("0",MAX_AREA_SQM,{minExclusive:true})));
  assert.ok(Number.isNaN(parseNumeric("100000000",MAX_AREA_SQM,{minExclusive:true})));
});

test("bedroom and bathroom counts must be whole smallint values",()=>{
  assert.equal(parseNumeric("3",MAX_SMALLINT,{integer:true}),3);
  assert.ok(Number.isNaN(parseNumeric("2.5",MAX_SMALLINT,{integer:true})));
  assert.ok(Number.isNaN(parseNumeric("32768",MAX_SMALLINT,{integer:true})));
});
