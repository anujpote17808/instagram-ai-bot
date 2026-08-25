const express = require("express");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

const OLLAMA_URL = "https://ollama.com/api/chat";

app.post("/api/chat", async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({
                error: "Prompt is required"
            });
        }

        const response = await fetch(OLLAMA_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.OLLAMA_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-oss:120b",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();

            console.error("Ollama API error:", errorText);

            return res.status(response.status).json({
                error: "Ollama API error",
                details: errorText
            });
        }

        const data = await response.json();

        console.log("Ollama response received");

        res.json({
            response: data.message?.content || "No response received."
        });

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            error: "Could not connect to Ollama",
            details: error.message
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});