const express = require("express");
const session = require("express-session");
const path = require("path");

const webRoutes = require("./routes/web");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "tokokita-praktikum-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 4 }, // 4 jam
  })
);

app.use("/api", apiRoutes);
app.use("/", webRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).send("Halaman/endpoint tidak ditemukan");
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`TokoKita berjalan di http://localhost:${PORT}`);
    console.log(`ENABLE_BUGS = ${process.env.ENABLE_BUGS !== "false"}`);
  });
}

module.exports = app;
