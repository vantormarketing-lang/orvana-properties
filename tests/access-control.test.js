import test from "node:test";
import assert from "node:assert/strict";
import {canRead,canWrite,canSetLeadStatus} from "../functions/_lib/access-control.js";

test("owner admin can access all operational modules",()=>{
  for(const resource of ["dashboard","submissions","properties","leads","viewings","followups","deals","team","audit","reminders"]) {
    assert.equal(canRead("owner_admin",resource),true,resource);
  }
  for(const resource of ["submissions","properties","team","leads","viewings","followups","deals"]) {
    assert.equal(canWrite("owner_admin",resource),true,resource);
  }
});

test("reviewer is limited to submissions and property review",()=>{
  for(const resource of ["dashboard","submissions","properties"]) assert.equal(canRead("reviewer",resource),true,resource);
  for(const resource of ["leads","viewings","followups","deals","team","audit","reminders"]) assert.equal(canRead("reviewer",resource),false,resource);
  assert.equal(canWrite("reviewer","submissions"),true);
  assert.equal(canWrite("reviewer","properties"),true);
  for(const resource of ["leads","viewings","followups","deals","team","audit","reminders"]) assert.equal(canWrite("reviewer",resource),false,resource);
});

test("sales agent can work only in assigned sales modules",()=>{
  for(const resource of ["dashboard","properties","leads","viewings","followups","deals","reminders"]) assert.equal(canRead("sales_agent",resource),true,resource);
  for(const resource of ["submissions","team","audit"]) assert.equal(canRead("sales_agent",resource),false,resource);
  for(const resource of ["leads","viewings","followups","deals"]) assert.equal(canWrite("sales_agent",resource),true,resource);
  for(const resource of ["submissions","properties","team","audit","reminders"]) assert.equal(canWrite("sales_agent",resource),false,resource);
});

test("sales agents cannot close or mark leads lost/spam outside deal pipeline",()=>{
  for(const status of ["new","contacted","qualified","viewing_scheduled","negotiation"]) assert.equal(canSetLeadStatus("sales_agent",status),true,status);
  for(const status of ["won","lost","spam"]) assert.equal(canSetLeadStatus("sales_agent",status),false,status);
  assert.equal(canSetLeadStatus("reviewer","new"),false);
  for(const status of ["new","contacted","qualified","viewing_scheduled","negotiation","won","lost","spam"]) assert.equal(canSetLeadStatus("owner_admin",status),true,status);
});

test("unknown roles and resources fail closed",()=>{
  assert.equal(canRead("unknown","dashboard"),false);
  assert.equal(canWrite("unknown","leads"),false);
  assert.equal(canRead("owner_admin","unknown"),false);
  assert.equal(canWrite("owner_admin","unknown"),false);
});
