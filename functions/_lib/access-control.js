export const READ_ACCESS = Object.freeze({
  owner_admin: Object.freeze(["dashboard","submissions","properties","leads","viewings","followups","deals","offers","team","audit","reminders"]),
  reviewer: Object.freeze(["dashboard","submissions","properties"]),
  sales_agent: Object.freeze(["dashboard","properties","leads","viewings","followups","deals","reminders"])
});

export const WRITE_ACCESS = Object.freeze({
  owner_admin: Object.freeze(["submissions","properties","team","leads","viewings","followups","deals","offers"]),
  reviewer: Object.freeze(["submissions","properties"]),
  sales_agent: Object.freeze(["leads","viewings","followups","deals"])
});

export const SALES_AGENT_LEAD_STATUSES = Object.freeze([
  "new","contacted","qualified","viewing_scheduled","negotiation"
]);

export function canRead(role, resource) {
  return READ_ACCESS[role]?.includes(resource) === true;
}

export function canWrite(role, resource) {
  return WRITE_ACCESS[role]?.includes(resource) === true;
}

export function canSetLeadStatus(role, status) {
  if (role === "sales_agent") return SALES_AGENT_LEAD_STATUSES.includes(status);
  return role === "owner_admin" && ["new","contacted","qualified","viewing_scheduled","negotiation","won","lost","spam"].includes(status);
}
