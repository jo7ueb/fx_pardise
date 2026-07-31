import { describe, expect, it } from "vitest";
import { calculateLot } from "../src/calculator.js";

const base = { balanceJPY: 100000, riskPercent: 1, stopPips: 20, minLot: 0.01, lotStep: 0.01 };

describe("lot calculator", () => {
  it("calculates USDJPY without conversion", () => {
    const result = calculateLot({ ...base, pipSize: 0.01, contractSize: 100000, quoteToJpyRate: 1 });
    expect(result.lossPerLotJPY).toBe(20000);
    expect(result.lots).toBe(0.05);
  });
  it("converts EURUSD loss with USDJPY", () => {
    const result = calculateLot({ ...base, pipSize: 0.0001, contractSize: 100000, quoteToJpyRate: 150 });
    expect(result.lossPerLotJPY).toBe(30000);
    expect(result.lots).toBe(0.03);
  });
  it("uses XM gold pips and contract size", () => {
    const result = calculateLot({ ...base, stopPips: 100, pipSize: 0.1, contractSize: 100, quoteToJpyRate: 150 });
    expect(result.lossPerLotJPY).toBe(150000);
    expect(result.lots).toBe(0);
  });
  it("uses XM silver pips and contract size", () => {
    const result = calculateLot({ ...base, stopPips: 100, pipSize: 0.01, contractSize: 5000, quoteToJpyRate: 150 });
    expect(result.lossPerLotJPY).toBe(750000);
    expect(result.lots).toBe(0);
  });
  it("floors to lot step without exceeding risk", () => {
    const result = calculateLot({ ...base, balanceJPY: 1000000, stopPips: 13, pipSize: 0.01, contractSize: 100000, quoteToJpyRate: 1 });
    expect(result.lots).toBe(0.07);
    expect(result.estimatedLossJPY).toBeLessThanOrEqual(result.riskJPY);
  });
  it("rejects invalid values", () => {
    expect(() => calculateLot({ ...base, balanceJPY: 0, pipSize: 0, contractSize: 100000, quoteToJpyRate: 1 })).toThrow();
  });
});
