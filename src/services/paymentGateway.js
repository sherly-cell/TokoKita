/**
 * paymentGateway.js
 *
 * Mensimulasikan layanan pembayaran pihak ketiga (payment gateway) yang
 * dipanggil oleh checkoutService.prosesPembayaran(order, gateway).
 *
 * Digunakan sebagai studi kasus Pertemuan 6 (Unit Testing Lanjut & Mocking):
 * karena fungsi ini "memanggil layanan eksternal", mahasiswa diminta membuat
 * mock/stub PaymentGatewayService alih-alih memanggil implementasi asli ini
 * di dalam unit test.
 *
 * Perilaku default (untuk keperluan demo end-to-end lewat UI/API — BUKAN
 * untuk dipakai langsung di unit test):
 *   - totalBayar > 10.000.000  -> gagal, alasan: "saldo_tidak_cukup"
 *   - metodePembayaran = "timeout_demo" -> gagal, alasan: "timeout"
 *   - selain itu               -> berhasil
 */

class PaymentGatewayService {
  async charge(totalBayar, metodePembayaran) {
    // simulasi latensi jaringan
    await new Promise((resolve) => setTimeout(resolve, 50));

    if (metodePembayaran === "timeout_demo") {
      const err = new Error("Koneksi ke payment gateway timeout");
      err.code = "timeout";
      throw err;
    }

    if (totalBayar > 10000000) {
      return {
        success: false,
        reason: "saldo_tidak_cukup",
        transactionId: null,
      };
    }

    return {
      success: true,
      reason: null,
      transactionId: `TRX-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    };
  }
}

module.exports = { PaymentGatewayService };
