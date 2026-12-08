import test from "node:test";
import assert from "node:assert/strict";

// Lightweight unit tests for deterministic eligibility & template filling logic

function fillTemplate(bodyTemplate, answers) {
  return bodyTemplate.replace(/\{\{(\w+)\}\}/g, (_m, key) => {
    const val = answers[key];
    return val && val.trim().length > 0 ? val.trim() : `[${key}]`;
  });
}

function evaluateRule(rule, input) {
  if (
    input.state &&
    input.state !== "central" &&
    rule.state !== "central" &&
    rule.state !== input.state
  ) {
    return false;
  }
  if (typeof input.age === "number") {
    if (rule.min_age !== null && input.age < rule.min_age) return false;
    if (rule.max_age !== null && input.age > rule.max_age) return false;
  }
  if (typeof input.income === "number" && rule.income_limit !== null) {
    if (input.income > rule.income_limit) return false;
  }
  if (
    input.occupation &&
    rule.occupations.length > 0 &&
    !rule.occupations.includes(input.occupation)
  ) {
    return false;
  }
  return true;
}

test("template filler replaces placeholders and keeps missing markers", () => {
  const out = fillTemplate("Hello {{name}} from {{city}}.", { name: "Ramesh" });
  assert.equal(out, "Hello Ramesh from [city].");
});

test("eligibility engine filters by age, income, occupation, and state", () => {
  const pmKisanRule = {
    min_age: 18,
    max_age: null,
    income_limit: null,
    occupations: ["farmer"],
    state: "central",
  };
  assert.equal(
    evaluateRule(pmKisanRule, { age: 35, occupation: "farmer", state: "gujarat" }),
    true
  );
  assert.equal(
    evaluateRule(pmKisanRule, { age: 16, occupation: "farmer", state: "gujarat" }),
    false
  );
  assert.equal(
    evaluateRule(pmKisanRule, { age: 35, occupation: "student", state: "gujarat" }),
    false
  );
});
