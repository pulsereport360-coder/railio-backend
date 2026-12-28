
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


// Station Search API
app.get("/api/stations/search", async (req, res) => {
    const q = String(req.query.q || "").trim();

    if (!q || q.length > 100) {
        return res.status(400).json({
            status: "error",
            message: "Please enter a valid station name."
        });
    }

    // RAILIO LOCAL STATION ALIAS
    const stationQuery = q.toLowerCase().trim();

    if (
        stationQuery === "rampurhat" ||
        stationQuery === "rampurhat junction" ||
        stationQuery === "রামপুরহাট"
    ) {
        return res.json({
            success: true,
            data: [
                {
                    code: "RPH",
                    name: "Rampurhat Junction",
                    city: "Rampurhat",
                    isActive: true
                }
            ],
            meta: {
                source: "RAILIO local station alias"
            }
        });
    }
    
    if (!RAILRADAR_API_KEY) {
        return res.status(503).json({
            status: "provider_not_configured"
        });
    }

    try {
        const apiUrl = new URL(
            "https://api.railradar.in/v1/lookup/search/stations"
        );
        apiUrl.searchParams.set("q", q);
        apiUrl.searchParams.set("limit", "10");
        apiUrl.searchParams.set("lang", "bn");

        const response = await fetch(apiUrl, {
            headers: {
                "Authorization": `Bearer ${RAILRADAR_API_KEY}`,
                "Accept": "application/json"
            },
            signal: AbortSignal.timeout(20000)
        });

        const body = await response.text();

        return res.status(response.status).json(
            JSON.parse(body)
        );
    } catch (error) {
        console.error("Station Search Error:", error.message);
        return res.status(502).json({
            status: "error",
            message: "Station search failed."
        });
    }
});

// REAL TRAINS BETWEEN STATIONS API
app.get("/api/trains", async (req, res) => {
    const from = String(req.query.from || "").trim().toUpperCase();
    const to = String(req.query.to || "").trim().toUpperCase();
    const date = String(req.query.date || "").trim();

    if (
        !/^[A-Z0-9]{1,10}$/.test(from) ||
        !/^[A-Z0-9]{1,10}$/.test(to) ||
        from === to
    ) {
        return res.status(400).json({
            status: "error",
            message: "Please enter valid different station codes."
        });
    }

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
            status: "error",
            message: "Date must be in YYYY-MM-DD format."
        });
    }

    if (!RAILRADAR_API_KEY) {
        return res.status(503).json({
            status: "provider_not_configured"
        });
    }

    try {
        const apiUrl = new URL(
            `https://api.railradar.in/v1/trains/between/${from}/${to}`
        );

        apiUrl.searchParams.set("live", "true");
        apiUrl.searchParams.set("lang", "bn");

        if (date) {
            apiUrl.searchParams.set("date", date);
        }

        const response = await fetch(apiUrl, {
            headers: {
                "Authorization": `Bearer ${RAILRADAR_API_KEY}`,
                "Accept": "application/json"
            },
            signal: AbortSignal.timeout(20000)
        });

        const body = await response.text();

        return res.status(response.status).json(
            JSON.parse(body)
        );
    } catch (error) {
        console.error("Train Search Error:", error.message);
        return res.status(502).json({
            status: "error",
            message: "Unable to search trains."
        });
    }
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
