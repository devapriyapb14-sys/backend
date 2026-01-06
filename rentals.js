const express = require("express");
const router = express.Router();

// Example: get all rentals
router.get("/", (req, res) => {
  res.send("Rentals route works!");
});

// Example: add a new rental
router.post("/", (req, res) => {
  const newRental = req.body; // get data from request body
  // Here you would normally save it to the database
  res.status(201).send({ message: "Rental added", rental: newRental });
});

module.exports = router;
