const express = require("express");
const router = express.Router();

const { products } = require("../data/products");
const store = require("../data/store");
const { validasiRegistrasi } = require("../services/validationService");
const { prosesPembayaran } = require("../services/checkoutService");

/**
 * POST /api/register
 * Body: { nama, usia, username, password, email }
 * 201 -> { id, nama, usia, username, email }
 * 400 -> { errors: { field: pesan } }
 */
router.post("/register", (req, res) => {
  const { nama, usia, username, password, email } = req.body;
  const usiaNum = usia !== undefined ? Number(usia) : usia;

  const { valid, errors } = validasiRegistrasi({ nama, usia: usiaNum, username, password, email });
  if (!valid) {
    return res.status(400).json({ errors });
  }
  if (store.findUserByUsername(username)) {
    return res.status(400).json({ errors: { username: "Username sudah digunakan" } });
  }

  const user = store.addUser({ nama, usia: usiaNum, username, password, email });
  // eslint-disable-next-line no-unused-vars
  const { password: _pw, ...safeUser } = user;
  return res.status(201).json(safeUser);
});

/**
 * POST /api/login
 * Body: { username, password }
 * 200 -> { userId, username, nama }
 * 401 -> { message }
 */
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = store.findUserByUsername(username);
  if (!user || user.password !== password) {
    return res.status(401).json({ message: "Username atau password salah" });
  }
  return res.status(200).json({ userId: user.id, username: user.username, nama: user.nama });
});

/**
 * GET /api/products?search=&kategori=
 * 200 -> [ { id, nama, kategori, harga, stok }, ... ]
 */
router.get("/products", (req, res) => {
  const { search, kategori } = req.query;
  let result = products;
  if (search) {
    const s = String(search).toLowerCase();
    result = result.filter((p) => p.nama.toLowerCase().includes(s));
  }
  if (kategori) {
    result = result.filter((p) => p.kategori.toLowerCase() === String(kategori).toLowerCase());
  }
  return res.status(200).json(result);
});

/**
 * GET /api/products/:id
 * 200 -> { id, nama, kategori, harga, stok }
 * 404 -> { message }
 */
router.get("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Produk tidak ditemukan" });
  return res.status(200).json(product);
});

/**
 * POST /api/cart
 * Body: { userId, productId, jumlah }
 * 200 -> { userId, items: [ { productId, nama, jumlah, hargaSatuan } ] }
 */
router.post("/cart", (req, res) => {
  const { userId, productId, jumlah } = req.body;
  const user = store.findUserById(userId);
  if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

  const product = products.find((p) => p.id === Number(productId));
  if (!product) return res.status(404).json({ message: "Produk tidak ditemukan" });

  const jumlahNum = Number(jumlah) || 1;
  const cart = store.getCart(user.id);
  const existing = cart.find((i) => i.productId === product.id);
  if (existing) {
    existing.jumlah += jumlahNum;
  } else {
    cart.push({ productId: product.id, jumlah: jumlahNum });
  }

  const items = cart.map((i) => {
    const p = products.find((pp) => pp.id === i.productId);
    return { productId: p.id, nama: p.nama, jumlah: i.jumlah, hargaSatuan: p.harga };
  });
  return res.status(200).json({ userId: user.id, items });
});

/**
 * POST /api/checkout
 * Body: { userId, metodePembayaran }
 * 200 -> hasil prosesPembayaran (status berhasil/gagal)
 * 400 -> { message } (keranjang kosong)
 * 404 -> { message } (user tidak ditemukan)
 */
router.post("/checkout", async (req, res) => {
  const { userId, metodePembayaran } = req.body;
  const user = store.findUserById(userId);
  if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

  const cart = store.getCart(user.id);
  if (!cart.length) return res.status(400).json({ message: "Keranjang belanja kosong" });

  const items = cart.map((i) => {
    const p = products.find((pp) => pp.id === i.productId);
    return { hargaSatuan: p.harga, jumlah: i.jumlah };
  });

  const hasil = await prosesPembayaran({ usia: user.usia, items, metodePembayaran });

  if (hasil.status === "berhasil") {
    store.addOrder({ userId: user.id, items: cart, ...hasil });
    store.clearCart(user.id);
  }

  return res.status(200).json(hasil);
});

/**
 * GET /api/orders/:userId
 * 200 -> [ { id, userId, items, totalBayar, status, ... } ]
 */
router.get("/orders/:userId", (req, res) => {
  const orders = store.getOrdersByUser(req.params.userId);
  return res.status(200).json(orders);
});

module.exports = router;
