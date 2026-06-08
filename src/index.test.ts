import { describe, it, expect } from "vitest";
import { getCurrencyMetadata } from "./index";

describe("getCurrencyMetadata", () => {
  describe("code", () => {
    it("returns the ISO code uppercased", () => {
      expect(getCurrencyMetadata("cad").code).toBe("CAD");
    });

    it("preserves already-uppercase code", () => {
      expect(getCurrencyMetadata("USD").code).toBe("USD");
    });
  });

  describe("fullName", () => {
    it("returns full name for CAD in en-US", () => {
      expect(getCurrencyMetadata("CAD").fullName).toBe("Canadian Dollar");
    });

    it("returns full name for USD in en-US", () => {
      expect(getCurrencyMetadata("USD").fullName).toBe("US Dollar");
    });

    it("returns full name for EUR in en-US", () => {
      expect(getCurrencyMetadata("EUR").fullName).toBe("Euro");
    });

    it("returns locale-specific full name for EUR in de-DE", () => {
      expect(getCurrencyMetadata("EUR", "de-DE").fullName).toBe("Euro");
    });

    it("returns locale-specific full name for USD in de-DE", () => {
      expect(getCurrencyMetadata("USD", "de-DE").fullName).toBe("US-Dollar");
    });
  });

  describe("symbol", () => {
    it("returns narrow symbol $ for CAD (not CA$)", () => {
      expect(getCurrencyMetadata("CAD").symbol).toBe("$");
    });

    it("returns $ for USD", () => {
      expect(getCurrencyMetadata("USD").symbol).toBe("$");
    });

    it("returns € for EUR", () => {
      expect(getCurrencyMetadata("EUR").symbol).toBe("€");
    });

    it("returns ¥ for JPY", () => {
      expect(getCurrencyMetadata("JPY").symbol).toBe("¥");
    });

    it("returns £ for GBP", () => {
      expect(getCurrencyMetadata("GBP").symbol).toBe("£");
    });
  });

  describe("emoji", () => {
    it("returns empty string (not yet implemented)", () => {
      expect(getCurrencyMetadata("USD").emoji).toBe("");
    });
  });

  describe("locale fallback", () => {
    it("defaults to en-US when no locale is provided", () => {
      const withDefault = getCurrencyMetadata("EUR");
      const withExplicit = getCurrencyMetadata("EUR", "en-US");
      expect(withDefault).toEqual(withExplicit);
    });
  });

  describe("input normalisation", () => {
    it("handles lowercase iso codes", () => {
      const result = getCurrencyMetadata("eur");
      expect(result.code).toBe("EUR");
      expect(result.fullName).toBe("Euro");
    });

    it("handles mixed-case iso codes", () => {
      expect(getCurrencyMetadata("Usd").code).toBe("USD");
    });
  });
});
