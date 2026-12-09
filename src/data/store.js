/**
 * store.js
 *
 * Penyimpanan data in-memory (bukan database sungguhan) — data akan hilang
 * setiap kali server di-restart. Ini disengaja agar praktikum tidak perlu
 * instalasi/konfigurasi database.
 */

let nextUserId = 1;
let nextOrderId = 1;

const state = {
  users: [],       // { id, nama, usia, username, password, email }
  orders: [],       // { id, userId, items, ...hasil prosesPembayaran, createdAt }
  carts: {},        // { [userId]: [{ productId, jumlah }] }
};

function resetStore() {
  state.users = [];
  state.orders = [];
  state.carts = {};
  nextUserId = 1;
  nextOrderId = 1;
}

function addUser(user) {
  const newUser = { id: nextUserId++, ...user };
  state.users.push(newUser);
  return newUser;
}

function findUserByUsername(username) {
  return state.users.find((u) => u.username === username);
}

function findUserById(id) {
  return state.users.find((u) => u.id === Number(id));
}

function getCart(userId) {
  if (!state.carts[userId]) state.carts[userId] = [];
  return state.carts[userId];
}

function clearCart(userId) {
  state.carts[userId] = [];
}

function addOrder(order) {
  const newOrder = { id: nextOrderId++, createdAt: new Date().toISOString(), ...order };
  state.orders.push(newOrder);
  return newOrder;
}

function getOrdersByUser(userId) {
  return state.orders.filter((o) => o.userId === Number(userId));
}

module.exports = {
  state,
  resetStore,
  addUser,
  findUserByUsername,
  findUserById,
  getCart,
  clearCart,
  addOrder,
  getOrdersByUser,
};
