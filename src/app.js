require("dotenv").config();
const express = require("express");
const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", (req, res) => {
    res.send("Content Broadcasting System is running");
});

module.exports = app;
