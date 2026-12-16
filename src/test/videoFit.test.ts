import { describe, expect, it } from "vitest";
import { fitPlaybackRate } from "../remotion/videoFit.ts";

describe("fitPlaybackRate", () => {
  it("devuelve 1 cuando el video dura lo mismo que el audio más el colchón final", () => {
    expect(fitPlaybackRate(10.5, 10)).toBeCloseTo(1, 5);
  });

  it("baja la velocidad (<1) cuando el audio es más largo que el video", () => {
    expect(fitPlaybackRate(36.8, 40)).toBeCloseTo(36.8 / 40.5, 5);
  });

  it("sube la velocidad (>1) cuando el audio es más corto que el video", () => {
    expect(fitPlaybackRate(40, 30)).toBeGreaterThan(1);
  });

  it("limita la velocidad a un rango razonable [0.5, 2]", () => {
    expect(fitPlaybackRate(5, 60)).toBe(0.5);
    expect(fitPlaybackRate(120, 10)).toBe(2);
  });

  it("falla con duraciones no positivas", () => {
    expect(() => fitPlaybackRate(0, 10)).toThrow();
    expect(() => fitPlaybackRate(10, 0)).toThrow();
  });
});
