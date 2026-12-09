/**
 * discountService.js
 *
 * Digunakan sebagai studi kasus:
 *  - Pertemuan 3: White Box Testing & Code Coverage (branch coverage)
 *  - Pertemuan 5: Unit Testing dasar
 *  - Pertemuan 10: validasi hasil hitungDiskon lewat API /api/checkout
 *
 * Aturan diskon:
 *   - Member berusia >= 60 tahun mendapat diskon 10%.
 *   - Total belanja >= Rp 500.000 mendapat diskon tambahan 5%.
 *   - Kedua diskon dapat terakumulasi (maksimum 15%).
 *
 * Fungsi ini TIDAK mengandung bug yang sengaja ditanam — cocok dipakai
 * sebagai contoh acuan (baseline) yang "bersih" untuk latihan coverage
 * dan unit testing.
 */

function hitungDiskon(usia, totalBelanja) {
  if (typeof usia !== "number" || typeof totalBelanja !== "number") {
    throw new TypeError("usia dan totalBelanja harus berupa angka");
  }
  if (totalBelanja < 0) {
    throw new RangeError("totalBelanja tidak boleh negatif");
  }

  let diskonPersen = 0;

  if (usia >= 60) {
    diskonPersen += 0.10;
  }

  if (totalBelanja >= 500000) {
    diskonPersen += 0.05;
  }

  const nominalDiskon = Math.round(totalBelanja * diskonPersen);
  const totalSetelahDiskon = totalBelanja - nominalDiskon;

  return {
    diskonPersen,
    nominalDiskon,
    totalSetelahDiskon,
  };
}

module.exports = { hitungDiskon };
