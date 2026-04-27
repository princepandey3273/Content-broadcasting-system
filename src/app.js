require("dotenv").config();
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth.routes");
const teacherRoutes = require("./routes/teacher.routes");
const principalRoutes = require("./routes/principal.routes");
const contentRoutes = require("./routes/content.routes");
const { notFound, errorHandler } = require("./middlewares/error.middleware");
const { attachUserFromCookie } = require("./middlewares/auth.middleware");

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.use(attachUserFromCookie);

app.get("/", (req, res) => {
    res.redirect("/auth/login");
});

app.use("/auth", authRoutes);
app.use("/teacher", teacherRoutes);
app.use("/principal", principalRoutes);
app.use("/content", contentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
