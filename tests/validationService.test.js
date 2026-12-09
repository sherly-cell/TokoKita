/**
 * Contoh unit test untuk fungsi validasi, dijalankan dalam mode "fixed"
 * (ENABLE_BUGS=false) sehingga hasilnya mencerminkan spesifikasi yang benar.
 * Jalankan test ini juga dengan ENABLE_BUGS=true (default) untuk melihat
 * test mana yang FAIL akibat BUG-01/02/03 — inilah yang menjadi dasar
 * laporan bug pada Pertemuan 4.
 */
process.env.ENABLE_BUGS = "false";

const {
  validasiUsia,
  validasiUsername,
  validasiPassword,
  validasiEmail,
} = require("../src/services/validationService");

describe("validasiUsia (mode fixed)", () => {
  test("TC-EP: usia di bawah rentang valid (10) -> false", () => {
    expect(validasiUsia(10)).toBe(false);
  });
  test("TC-EP: usia dalam rentang valid (35) -> true", () => {
    expect(validasiUsia(35)).toBe(true);
  });
  test("TC-EP: usia di atas rentang valid (75) -> false", () => {
    expect(validasiUsia(75)).toBe(false);
  });
  test("TC-BV: usia 16 (batas bawah - 1) -> false", () => {
    expect(validasiUsia(16)).toBe(false);
  });
  test("TC-BV: usia 17 (batas bawah) -> true", () => {
    expect(validasiUsia(17)).toBe(true);
  });
  test("TC-BV: usia 60 (batas atas) -> true", () => {
    expect(validasiUsia(60)).toBe(true);
  });
  test("TC-BV: usia 61 (batas atas + 1) -> false", () => {
    expect(validasiUsia(61)).toBe(false);
  });
});

describe("validasiUsername (mode fixed)", () => {
  test("TC-BV: panjang 4 karakter (batas bawah - 1) -> false", () => {
    expect(validasiUsername("abcd")).toBe(false);
  });
  test("TC-BV: panjang 5 karakter (batas bawah) -> true", () => {
    expect(validasiUsername("abcde")).toBe(true);
  });
  test("TC-BV: panjang 15 karakter (batas atas) -> true", () => {
    expect(validasiUsername("abcdefghijklmno")).toBe(true);
  });
  test("TC-BV: panjang 16 karakter (batas atas + 1) -> false", () => {
    expect(validasiUsername("abcdefghijklmnop")).toBe(false);
  });
});

describe("validasiPassword", () => {
  test("kurang dari 8 karakter -> false", () => {
    expect(validasiPassword("abc123")).toBe(false);
  });
  test("hanya huruf tanpa angka -> false", () => {
    expect(validasiPassword("abcdefgh")).toBe(false);
  });
  test("kombinasi huruf & angka, >= 8 karakter -> true", () => {
    expect(validasiPassword("abcdefg1")).toBe(true);
  });
});

describe("validasiEmail (mode fixed)", () => {
  test("tanpa tanda @ -> false", () => {
    expect(validasiEmail("budiexample.com")).toBe(false);
  });
  test("tanpa TLD/titik setelah domain -> false", () => {
    expect(validasiEmail("budi@example")).toBe(false);
  });
  test("format valid -> true", () => {
    expect(validasiEmail("budi@example.com")).toBe(true);
  });
});
