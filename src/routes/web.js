const express = require("express");
const router = express.Router();

const { products } = require("../data/products");
const store = require("../data/store");
const { validasiRegistrasi } = require("../services/validationService");
const { prosesPembayaran } = require("../services/checkoutService");
const { hitungDiskon } = require("../services/discountService");

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect("/login");
  next();
}

router.get("/", (req, res) => res.redirect(req.session.userId ? "/products" : "/login"));

// ---------- REGISTRASI ----------
router.get("/register", (req, res) => {
  res.render("register", { errors: {}, values: {} });
});

router.post("/register", (req, res) => {
  const { nama, usia, username, password, email } = req.body;
  const usiaNum = usia !== undefined && usia !== "" ? Number(usia) : usia;

  const { valid, errors } = validasiRegistrasi({ nama, usia: usiaNum, username, password, email });

  if (valid && store.findUserByUsername(username)) {
    errors.username = "Username sudah digunakan";
  }

  if (Object.keys(errors).length > 0) {
    return res.render("register", { errors, values: { nama, usia, username, email } });
  }

  store.addUser({ nama, usia: usiaNum, username, password, email });
  res.redirect("/login?registered=1");
});

// ---------- LOGIN ----------
router.get("/login", (req, res) => {
  res.render("login", {
    error: null,
    registered: req.query.registered === "1",
  });
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = store.findUserByUsername(username);
  if (!user || user.password !== password) {
    return res.render("login", { error: "Username atau password salah", registered: false });
  }
  req.session.userId = user.id;
  res.redirect("/products");
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// ---------- PRODUK ----------
router.get("/products", requireLogin, (req, res) => {
  const { search, kategori } = req.query;
  let list = products;
  if (search) {
    const s = String(search).toLowerCase();
    list = list.filter((p) => p.nama.toLowerCase().includes(s));
  }
  if (kategori) {
    list = list.filter((p) => p.kategori.toLowerCase() === String(kategori).toLowerCase());
  }
  const kategoriList = [...new Set(products.map((p) => p.kategori))];
  const cart = store.getCart(req.session.userId);
  const cartCount = cart.reduce((sum, i) => sum + i.jumlah, 0);
  res.render("products", { products: list, kategoriList, search: search || "", kategori: kategori || "", cartCount });
});

router.post("/cart/add", requireLogin, (req, res) => {
  const { productId, jumlah } = req.body;
  const product = products.find((p) => p.id === Number(productId));
  if (product) {
    const cart = store.getCart(req.session.userId);
    const jumlahNum = Number(jumlah) || 1;
    const existing = cart.find((i) => i.productId === product.id);
    if (existing) existing.jumlah += jumlahNum;
    else cart.push({ productId: product.id, jumlah: jumlahNum });
  }
  res.redirect("/products");
});

// ---------- KERANJANG ----------
router.get("/cart", requireLogin, (req, res) => {
  const cartRaw = store.getCart(req.session.userId);
  const items = cartRaw.map((i) => {
    const p = products.find((pp) => pp.id === i.productId);
    return { productId: p.id, nama: p.nama, hargaSatuan: p.harga, jumlah: i.jumlah, subtotal: p.harga * i.jumlah };
  });
  const totalBelanja = items.reduce((sum, i) => sum + i.subtotal, 0);
  res.render("cart", { items, totalBelanja });
});

router.post("/cart/remove", requireLogin, (req, res) => {
  const { productId } = req.body;
  const cart = store.getCart(req.session.userId);
  const idx = cart.findIndex((i) => i.productId === Number(productId));
  if (idx >= 0) cart.splice(idx, 1);
  res.redirect("/cart");
});

// ---------- CHECKOUT ----------
router.get("/checkout", requireLogin, (req, res) => {
  const user = store.findUserById(req.session.userId);
  const cartRaw = store.getCart(req.session.userId);
  if (!cartRaw.length) return res.redirect("/cart");

  const items = cartRaw.map((i) => {
    const p = products.find((pp) => pp.id === i.productId);
    return { nama: p.nama, hargaSatuan: p.harga, jumlah: i.jumlah };
  });
  const totalBelanja = items.reduce((sum, i) => sum + i.hargaSatuan * i.jumlah, 0);
  const ringkasan = hitungDiskon(user.usia, totalBelanja);

  res.render("checkout", { items, totalBelanja, ringkasan });
});

router.post("/checkout", requireLogin, async (req, res) => {
  const user = store.findUserById(req.session.userId);
  const cartRaw = store.getCart(req.session.userId);
  if (!cartRaw.length) return res.redirect("/cart");

  const items = cartRaw.map((i) => {
    const p = products.find((pp) => pp.id === i.productId);
    return { hargaSatuan: p.harga, jumlah: i.jumlah };
  });

  const { metodePembayaran } = req.body;
  const hasil = await prosesPembayaran({ usia: user.usia, items, metodePembayaran });

  if (hasil.status === "berhasil") {
    store.addOrder({ userId: user.id, items: cartRaw, ...hasil });
    store.clearCart(user.id);
  }

  res.render("checkout_result", { hasil });
});

// ---------- RIWAYAT PESANAN ----------
router.get("/orders", requireLogin, (req, res) => {
  const orders = store.getOrdersByUser(req.session.userId);
  res.render("orders", { orders });
});

module.exports = router;
