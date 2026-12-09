/**
 * Contoh unit test dengan MOCKING untuk Pertemuan 6.
 *
 * prosesPembayaran(order, gateway) menerima parameter `gateway` opsional
 * (dependency injection). Di sini kita membuat mock/stub sendiri untuk
 * PaymentGatewayService, sehingga unit test TIDAK bergantung pada
 * implementasi asli (yang mengandung setTimeout / randomness).
 */

const { prosesPembayaran } = require("../src/services/checkoutService");

function buatOrderContoh(usia = 30, hargaSatuan = 100000, jumlah = 1) {
  return {
    usia,
    items: [{ hargaSatuan, jumlah }],
    metodePembayaran: "transfer_bank",
  };
}

describe("prosesPembayaran (dengan mock PaymentGatewayService)", () => {
  test("Skenario: pembayaran berhasil", async () => {
    const mockGateway = {
      charge: jest.fn().mockResolvedValue({
        success: true,
        reason: null,
        transactionId: "TRX-MOCK-001",
      }),
    };

    const order = buatOrderContoh(30, 100000, 1); // total 100000, tanpa diskon
    const hasil = await prosesPembayaran(order, mockGateway);

    expect(hasil.status).toBe("berhasil");
    expect(hasil.transactionId).toBe("TRX-MOCK-001");
    expect(mockGateway.charge).toHaveBeenCalledWith(100000, "transfer_bank");
  });

  test("Skenario: pembayaran gagal - saldo tidak cukup", async () => {
    const mockGateway = {
      charge: jest.fn().mockResolvedValue({
        success: false,
        reason: "saldo_tidak_cukup",
        transactionId: null,
      }),
    };

    const order = buatOrderContoh(30, 20000000, 1);
    const hasil = await prosesPembayaran(order, mockGateway);

    expect(hasil.status).toBe("gagal");
    expect(hasil.alasanGagal).toBe("saldo_tidak_cukup");
    expect(hasil.transactionId).toBeNull();
  });

  test("Skenario: gateway melempar error timeout", async () => {
    const mockGateway = {
      charge: jest.fn().mockRejectedValue(Object.assign(new Error("timeout"), { code: "timeout" })),
    };

    const order = buatOrderContoh(30, 100000, 1);

    await expect(prosesPembayaran(order, mockGateway)).rejects.toThrow("timeout");
  });

  test("Diskon dihitung sebelum dikirim ke gateway (usia 65, belanja 600000 -> diskon 15%)", async () => {
    const mockGateway = {
      charge: jest.fn().mockResolvedValue({ success: true, reason: null, transactionId: "TRX-MOCK-002" }),
    };

    const order = buatOrderContoh(65, 600000, 1);
    await prosesPembayaran(order, mockGateway);

    // total setelah diskon 15% dari 600000 = 510000
    expect(mockGateway.charge).toHaveBeenCalledWith(510000, "transfer_bank");
  });
});
