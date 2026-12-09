const { hitungDiskon } = require("../src/services/discountService");

describe("hitungDiskon", () => {
  test("usia < 60 dan belanja < 500000 -> tanpa diskon", () => {
    const hasil = hitungDiskon(30, 100000);
    expect(hasil.diskonPersen).toBe(0);
    expect(hasil.totalSetelahDiskon).toBe(100000);
  });

  test("usia >= 60 -> diskon 10%", () => {
    const hasil = hitungDiskon(60, 100000);
    expect(hasil.diskonPersen).toBeCloseTo(0.10);
    expect(hasil.totalSetelahDiskon).toBe(90000);
  });

  test("belanja >= 500000 -> diskon tambahan 5%", () => {
    const hasil = hitungDiskon(30, 500000);
    expect(hasil.diskonPersen).toBeCloseTo(0.05);
    expect(hasil.totalSetelahDiskon).toBe(475000);
  });

  test("usia >= 60 DAN belanja >= 500000 -> diskon terakumulasi 15%", () => {
    const hasil = hitungDiskon(65, 600000);
    expect(hasil.diskonPersen).toBeCloseTo(0.15);
    expect(hasil.totalSetelahDiskon).toBe(510000);
  });

  test("boundary: usia tepat 59 -> tidak dapat diskon usia", () => {
    const hasil = hitungDiskon(59, 100000);
    expect(hasil.diskonPersen).toBe(0);
  });

  test("boundary: belanja tepat 499999 -> tidak dapat diskon belanja", () => {
    const hasil = hitungDiskon(30, 499999);
    expect(hasil.diskonPersen).toBe(0);
  });

  test("totalBelanja negatif -> melempar RangeError", () => {
    expect(() => hitungDiskon(30, -1000)).toThrow(RangeError);
  });

  test("parameter bukan angka -> melempar TypeError", () => {
    expect(() => hitungDiskon("tiga puluh", 100000)).toThrow(TypeError);
  });
});
