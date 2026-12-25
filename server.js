const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Home API
app.get("/", (req, res) => {
    res.json({
        app: "RAILIO",
        message: "RAILIO Backend is running!",
        status: "success"
    });
});

// API Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        service: "RAILIO Backend"
    });
});

// Train Search Demo API
app.get("/api/trains", (req, res) => {
    res.json({
        status: "demo",
        message: "Train search API is ready for integration.",
        trains: []
    });
});

// PNR Validation API
app.get("/api/pnr/:number", (req, res) => {
    const pnr = req.params.number;

    if (!/^[0-9]{10}$/.test(pnr)) {
        return res.status(400).json({
            status: "error",
            message: "Please enter a valid 10-digit PNR number"
        });
    }

    res.json({
        status: "demo",
        message: "PNR accepted. Live result requires an authorized data provider.",
        pnr: pnr
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`RAILIO Backend running on port ${PORT}`);
});
