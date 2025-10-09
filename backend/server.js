const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// Schema & Model
const expenseSchema = new mongoose.Schema({
    date: { type: String, required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["income", "expense"], required: true }
});

const Expense = mongoose.model("Expense", expenseSchema);

// ------------------- ADD -------------------
app.post("/api/add", async (req, res) => {
    try {
        const { date, title, amount, type } = req.body;
        const expense = new Expense({ date, title, amount, type });
        await expense.save();
        res.status(201).json({ message: "Added successfully", expense });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- GET ALL TRANSACTIONS -------------------
app.get("/api/transactions", async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- GET BY MONTH -------------------
app.get("/api/month/:year/:month", async (req, res) => {
    try {
        const { year, month } = req.params;
        const regex = new RegExp(`^${year}-${month}`);
        const expenses = await Expense.find({ date: { $regex: regex } }).sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- SUMMARY -------------------
app.get("/api/summary", async (req, res) => {
    try {
        const all = await Expense.find();
        let income = 0, expense = 0;
        all.forEach(e => e.type === "income" ? income += e.amount : expense += e.amount);
        res.json({ income, expense });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get("/api/summary/:year/:month", async (req, res) => {
    try {
        const { year, month } = req.params;
        const regex = new RegExp(`^${year}-${month}`);
        const all = await Expense.find({ date: { $regex: regex } });
        let income = 0, expense = 0;
        all.forEach(e => e.type === "income" ? income += e.amount : expense += e.amount);
        res.json({ income, expense });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- UPDATE -------------------
app.put("/api/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { date, title, amount, type } = req.body;
        const updated = await Expense.findByIdAndUpdate(id, { date, title, amount, type }, { new: true });
        if (!updated) return res.status(404).json({ error: "Transaction not found" });
        res.json({ message: "Updated successfully", expense: updated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- DELETE -------------------
app.delete("/api/delete/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Expense.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ error: "Transaction not found" });
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------- START SERVER -------------------
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
