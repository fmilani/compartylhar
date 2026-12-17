import { describe, expect, test } from "bun:test";
import { formatCents, splitExpenses } from "./split";

describe("splitExpenses", () => {
  test("splits an expense evenly among the guests sharing it", () => {
    const split = splitExpenses([
      { id: "beer", cents: 9000, guestIds: ["ana", "bia", "caio"] },
    ]);
    expect(split.totalFor("ana")).toBe(3000);
    expect(split.totalFor("bia")).toBe(3000);
    expect(split.totalFor("caio")).toBe(3000);
  });

  test("gives leftover cents to the first guests so shares add up", () => {
    const split = splitExpenses([
      { id: "meat", cents: 1000, guestIds: ["ana", "bia", "caio"] },
    ]);
    expect(split.shareOf("ana", "meat")).toBe(334);
    expect(split.shareOf("bia", "meat")).toBe(333);
    expect(split.shareOf("caio", "meat")).toBe(333);
  });

  test("only charges guests for what they share", () => {
    const split = splitExpenses([
      { id: "beer", cents: 6000, guestIds: ["ana", "bia"] },
      { id: "meat", cents: 9000, guestIds: ["ana", "bia", "caio"] },
      { id: "salad", cents: 2000, guestIds: ["caio"] },
      { id: "ice", cents: 500, guestIds: [] },
    ]);
    expect(split.totalFor("ana")).toBe(6000);
    expect(split.totalFor("bia")).toBe(6000);
    expect(split.totalFor("caio")).toBe(5000);
    expect(split.shareOf("caio", "beer")).toBe(0);
    expect(split.totalFor("nobody")).toBe(0);
  });
});

test("formatCents formats as Brazilian reais", () => {
  expect(formatCents(123456).replace(/\s/g, " ")).toBe("R$ 1.234,56");
});
