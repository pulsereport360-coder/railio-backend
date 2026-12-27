
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const RAILRADAR_API_KEY = process.env.RAILRADAR_API_KEY;

// Home API
app.get("/", (req, res) => {
    res.json({
        app: "RAILIO",
        message: "RAILIO Backend is running!",
        status: "success"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        service: "RAILIO Backend",
        providerConfigured: Boolean(RAILRADAR_API_KEY)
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
        message: "PNR accepted. Live result requires integration.",
        pnr
    });
});

// REAL LIVE TRAIN STATUS API
app.get("/api/live-status/:trainNumber", async (req, res) => {

    const trainNumber = req.params.trainNumber;

    if (!/^[0-9]{5}$/.test(trainNumber)) {
        return res.status(400).json({
            status: "error",
            message: "Please enter a valid 5-digit train number"
        });
    }

    if (!RAILRADAR_API_KEY) {
        return res.status(503).json({
            status: "provider_not_configured",
            message: "RailRadar API key is missing."
        });
    }

    try {

        const apiUrl =
            `https://api.railradar.in/v1/trains/${trainNumber}/live`;

        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${RAILRADAR_API_KEY}`,
                "Accept": "application/json"
            },
            signal: AbortSignal.timeout(20000)
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            data = {
                message: responseText || "Invalid response from provider"
            };
        }

        if (!response.ok) {
            return res.status(response.status).json({
                status: "provider_error",
                providerStatus: response.status,
                trainNumber,
                message: data
            });
        }

        return res.status(200).json({
            status: "success",
            provider: "RailRadar",
            trainNumber,
            data
        });

    } catch (error) {

        console.error("RailRadar API Error:", error.message);

        return res.status(502).json({
            status: "error",
            message: "Unable to connect to RailRadar API."
        });
    }
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`RAILIO Backend running on port ${PORT}`);
});
