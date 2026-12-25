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

// RAILIO LIVE TRAIN STATUS API
app.get("/api/live-status/:trainNumber", (req, res) => {

    const trainNumber = req.params.trainNumber;

    if (!/^[0-9]{5}$/.test(trainNumber)) {
        return res.status(400).json({
            status: "error",
            message: "Please enter a valid 5-digit train number"
        });
    }

    // Real railway data provider is not connected yet.
    return res.status(503).json({
        status: "provider_not_configured",
        message: "Live railway data provider is not connected yet.",
        trainNumber: trainNumber
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`RAILIO Backend running on port ${PORT}`);
});
