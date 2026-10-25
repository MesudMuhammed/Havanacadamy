import { describe, expect, it } from "vitest";
import { ownedCourses, orderBlocker, itemPrice, isFree, type Order, type Overrides } from "@/lib/store";
import { PACKAGES, PAY_ACCOUNTS, PHONES } from "@/data/site";
import { NATURAL_SEM1_IDS } from "@/data/courses";

const order = (p: Partial<Order>): Order => ({
  id: "1", item: "course:general-physics", label: "x", amount: 100, method: "Telebirr", ref: "A1",
  file: "s.png", courseIds: ["general-physics"], status: "pending", at: 0, ...p,
});

describe("orders", () => {
  it("pending orders do not unlock courses", () => {
    expect(ownedCourses([order({})])).toEqual([]);
  });
  it("approved orders unlock their courses", () => {
    expect(ownedCourses([order({ status: "approved" })])).toEqual(["general-physics"]);
  });
  it("package is 390 ETB and contains exactly the 7 subjects", () => {
    const p = PACKAGES.find((x) => x.id === "natural-freshman-first-semester")!;
    expect(p.priceETB).toBe(390);
    expect(p.courseIds).toEqual(NATURAL_SEM1_IDS);
    expect(p.courseIds).toHaveLength(7);
  });
  it("blocks a reused transaction reference", () => {
    expect(orderBlocker([order({})], ["general-psychology"], "a1")).not.toBeNull();
  });
  it("blocks buying something already covered", () => {
    expect(orderBlocker([order({ status: "approved" })], ["general-physics"], "B2")).not.toBeNull();
  });
  it("allows after a rejected order", () => {
    expect(orderBlocker([order({ status: "rejected" })], ["general-physics"], "A1")).toBeNull();
  });
  it("pays by Telebirr only, to account 0959233402 in the name of Msud", () => {
    expect(PAY_ACCOUNTS).toHaveLength(1);
    expect(PAY_ACCOUNTS[0]!.method).toBe("Telebirr");
    expect(PAY_ACCOUNTS[0]!.number).toBe("0959233402");
    expect(PAY_ACCOUNTS[0]!.name).toBe("Msud");
  });
  it("lists only 0959233402 as the contact number", () => {
    expect(PHONES).toEqual(["0959233402"]);
  });
  it("admin free toggle makes an item cost 0; untoggling restores the base price", () => {
    const ov: Overrides = { prices: {}, videos: {}, pdfs: {}, titles: {}, free: { "general-physics": 1 } };
    expect(isFree(ov, "general-physics")).toBe(true);
    expect(itemPrice(ov, "general-physics", 100)).toBe(0);
    expect(itemPrice({ ...ov, free: {} }, "general-physics", 100)).toBe(100);
  });
});
