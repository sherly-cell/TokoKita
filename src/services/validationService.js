/**
 * validationService.js
 *
 * CATATAN UNTUK ASISTEN PRAKTIKUM:
 * File ini memiliki flag ENABLE_BUGS yang dikendalikan lewat environment
 * variable ENABLE_BUGS (default: "true"). Ketika bernilai "true", tiga fungsi
 * validasi di bawah mengandung bug yang SENGAJA ditanam agar dapat ditemukan
 * mahasiswa melalui test case Equivalence Partitioning & Boundary Value
 * Analysis pada Pertemuan 2, dieksekusi pada Pertemuan 4 (Bug Reporting).
 *
 * Jalankan `ENABLE_BUGS=false npm start` untuk mendapatkan versi yang sudah
 * diperbaiki (dipakai mulai Pertemuan 13 — Integrasi & Regression Testing).
 *
 * Daftar bug (lihat juga Lampiran_Bug_Diketahui.md):
 *   BUG-01 (usia)     : batas atas valid seharusnya 60, bukan 61.
 *   BUG-02 (username) : panjang maksimum 15 karakter tidak diperiksa.
 *   BUG-03 (email)    : format email tanpa TLD (mis. "user@domain") lolos validasi.
 */

const ENABLE_BUGS = process.env.ENABLE_BUGS !== "false";

function validasiUsia(usia) {
  const n = Number(usia);
  if (!Number.isInteger(n)) return false;

  if (ENABLE_BUGS) {
    // BUG-01: batas atas seharusnya 60, bukan 61 (off-by-one).
    return n >= 17 && n <= 61;
  }
  return n >= 17 && n <= 60;
}

function validasiUsername(username) {
  if (typeof username !== "string") return false;

  if (ENABLE_BUGS) {
    // BUG-02: hanya memeriksa batas bawah, batas atas (15 karakter) tidak diperiksa.
    return username.length >= 5;
  }
  return username.length >= 5 && username.length <= 15;
}

function validasiPassword(password) {
  if (typeof password !== "string") return false;
  const cukupPanjang = password.length >= 8;
  const adaHuruf = /[a-zA-Z]/.test(password);
  const adaAngka = /[0-9]/.test(password);
  return cukupPanjang && adaHuruf && adaAngka;
}

function validasiEmail(email) {
  if (typeof email !== "string") return false;

  if (ENABLE_BUGS) {
    // BUG-03: regex tidak mewajibkan titik/TLD setelah domain.
    return /^[^\s@]+@[^\s@]+$/.test(email);
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validasiRegistrasi({ nama, usia, username, password, email }) {
  const errors = {};
  if (!nama || String(nama).trim().length === 0) errors.nama = "Nama wajib diisi";
  if (!validasiUsia(usia)) errors.usia = "Usia tidak memenuhi syarat (17-60 tahun)";
  if (!validasiUsername(username)) errors.username = "Username tidak memenuhi syarat (5-15 karakter)";
  if (!validasiPassword(password)) errors.password = "Password minimal 8 karakter dan mengandung huruf & angka";
  if (!validasiEmail(email)) errors.email = "Format email tidak valid";
  return { valid: Object.keys(errors).length === 0, errors };
}


// DEMO CODE SMELL - WARNING
function demonstrasiCodeSmell(nilai) {
  const variabelTidakDipakai = 123;

  return nilai == "10";
}

// DEMO CODE SMELL - ERROR
var contohVariabelVar = 100;

module.exports = {
  ENABLE_BUGS,
  validasiUsia,
  validasiUsername,
  validasiPassword,
  validasiEmail,
  validasiRegistrasi,
};
