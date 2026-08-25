const express = require("express");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
const OLLAMA_URL = "http://localhost:11434";
app.get("/auth/instagram/callback", (req, res) => {
    console.log("Instagram callback received");
    console.log(req.query);

    res.send("Instagram authorization callback received!");
});
app.post("/api/chat", async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({
                error: "Prompt is required"
            });
        }

        const fullPrompt = `
You are Instagram AI Assistant, an expert social media assistant.

Your main purpose is to help users grow and manage their Instagram presence.

You can help with:
- Instagram captions
- Instagram hashtags
- Reels ideas
- Post ideas
- Content calendars
- Instagram bios
- Content strategy
- Engagement ideas
- Trending content concepts
- Audience growth strategies
- Personal branding
- Business Instagram strategies

Rules:
1. Give practical and useful answers.
2. Keep answers easy to understand.
3. When generating captions, make them engaging and natural.
4. When generating hashtags, provide relevant hashtags.
5. When giving content ideas, give multiple options.
6. Do not pretend that you can access an Instagram account unless an API is actually connected.
7. If the user asks about Instagram analytics, explain what data is needed.
8. Focus specifically on Instagram whenever possible.

User request:
${prompt}
`;

        const response = await fetch(`${OLLAMA_URL}/api/generate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama3.2",
                prompt: fullPrompt,
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();

            return res.status(response.status).json({
                error: errorText
            });
        }

        const data = await response.json();

        res.json({
            response: data.response
        });

    } catch (error) {
        console.error("Ollama error:", error);

        res.status(500).json({
            error: "Could not connect to Ollama",
            details: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});