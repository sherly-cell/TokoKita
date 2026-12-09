/**
 * checkoutService.js
 *
 * prosesPembayaran(order, gateway) adalah fungsi utama studi kasus Pertemuan 6
 * (mocking). Parameter `gateway` sengaja dibuat dapat disuntik (dependency
 * injection) — pada unit test, mahasiswa mengganti `gateway` dengan mock/stub,
 * sedangkan pada aplikasi nyata (route /checkout, /api/checkout) dipakai
 * instance PaymentGatewayService yang sesungguhnya.
 */

const { hitungDiskon } = require("./discountService");
const { PaymentGatewayService } = require("./paymentGateway");

const defaultGateway = new PaymentGatewayService();

/**
 * @param {{usia:number, items:Array<{hargaSatuan:number, jumlah:number}>, metodePembayaran:string}} order
 * @param {{charge:Function}} gateway - default: PaymentGatewayService asli
 */
async function prosesPembayaran(order, gateway = defaultGateway) {
  const totalBelanja = order.items.reduce(
    (sum, item) => sum + item.hargaSatuan * item.jumlah,
    0
  );

  const { diskonPersen, nominalDiskon, totalSetelahDiskon } = hitungDiskon(
    order.usia,
    totalBelanja
  );

  const hasilPembayaran = await gateway.charge(
    totalSetelahDiskon,
    order.metodePembayaran
  );

  return {
    totalBelanja,
    diskonPersen,
    nominalDiskon,
    totalBayar: totalSetelahDiskon,
    status: hasilPembayaran.success ? "berhasil" : "gagal",
    alasanGagal: hasilPembayaran.reason,
    transactionId: hasilPembayaran.transactionId,
  };
}

module.exports = { prosesPembayaran };
