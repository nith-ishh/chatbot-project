import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ✅ SERVE PUBLIC FILES (CSS, JS, HTML) */
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "10mb" }));

/* ✅ LOAD INDEX FILE */
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ================= API CONFIG ================= */

const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.error("❌ GOOGLE_API_KEY missing");
}

/* MODEL QUEUE */
const MODEL_QUEUE = [
  "gemini-3-flash-preview",
  "gemini-2.5-flash",
  "gemini-1.5-flash"
];

const wait = (ms) => new Promise(r => setTimeout(r, ms));

/* ================= AI GENERATION ================= */

async function generateContent(prompt, history, modelIndex = 0, retries = 2) {

  const model = MODEL_QUEUE[modelIndex] || MODEL_QUEUE[0];

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

  const contents = [];

  if (Array.isArray(history)) {
    history.forEach(m => {
      if (!m.content) return;

      contents.push({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }]
      });
    });
  }

  contents.push({
    role: "user",
    parts: [{ text: prompt }]
  });

  try {

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents })
    });

    const data = await response.json();

    if (!response.ok) {

      if ([404, 429, 500].includes(response.status)) {

        if (modelIndex < MODEL_QUEUE.length - 1) {
          return generateContent(prompt, history, modelIndex + 1, retries);
        }

        if (retries > 0) {
          await wait(1500);
          return generateContent(prompt, history, 0, retries - 1);
        }
      }

      throw new Error(data.error?.message || "API Error");
    }

    return { data, usedModel: model };

  } catch (err) {

    if (retries > 0) {
      await wait(1000);
      return generateContent(prompt, history, modelIndex, retries - 1);
    }

    throw err;
  }
}

/* ================= TEXT GENERATION ROUTE ================= */

app.post("/generate", async (req, res) => {

  const { prompt, history } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt missing" });
  }

  try {

    const result = await generateContent(prompt, history);

    const text =
      result.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response";

    res.json({
      response: text,
      model: result.usedModel
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });
  }
});

/* ================= PDF EXPORT ROUTE ================= */

app.post("/exportPDF", async (req, res) => {

  try {

    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "No content" });
    }

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]);

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    let y = 800;

    const lines = font.splitTextIntoLines(content, 500);

    lines.forEach(line => {

      if (y < 40) {
        page = pdfDoc.addPage([595, 842]);
        y = 800;
      }

      page.drawText(line, {
        x: 50,
        y,
        size: 12,
        font,
        color: rgb(0, 0, 0)
      });

      y -= 17;
    });

    const pdfBytes = await pdfDoc.save();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=chat.pdf");

    res.send(Buffer.from(pdfBytes));

  } catch (err) {

    res.status(500).json({
      error: err.message
    });
  }
});

/* ================= LOCAL SERVER ================= */

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
}

export default app;
