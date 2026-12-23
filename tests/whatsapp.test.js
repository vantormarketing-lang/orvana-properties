import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWhatsAppNumber, buildWhatsAppUrl } from "../admin/whatsapp.js";

test("normalizes common Egyptian phone formats", () => {
  assert.equal(normalizeWhatsAppNumber("01012345678"), "201012345678");
  assert.equal(normalizeWhatsAppNumber("+20 101 234 5678"), "201012345678");
  assert.equal(normalizeWhatsAppNumber("00201012345678"), "201012345678");
  assert.equal(normalizeWhatsAppNumber("1012345678"), "201012345678");
});

test("preserves valid international numbers and rejects invalid input", () => {
  assert.equal(normalizeWhatsAppNumber("+966 50 123 4567"), "966501234567");
  assert.equal(normalizeWhatsAppNumber("not a phone"), null);
  assert.equal(normalizeWhatsAppNumber("123"), null);
});

test("builds an editable WhatsApp deep link with encoded message", () => {
  const url = buildWhatsAppUrl("01012345678", "أهلاً\nمهتم بالعقار");
  assert.match(url, /^https:\/\/wa\.me\/201012345678\?text=/);
  assert.match(url, /%D8%A3%D9%87%D9%84%D8%A7/);
  assert.equal(buildWhatsAppUrl("bad", "hello"), null);
});
