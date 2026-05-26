import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set high body limit to support uploading audio files (up to ~25MB)
  app.use(express.json({ limit: "25mb" }));

  function getGenAI() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in Settings > Secrets of Google AI Studio.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API Endpoint for processing audio files and microphone input
  app.post("/api/analyze-audio", async (req: express.Request, res: express.Response) => {
    try {
      const { audioData, mimeType } = req.body;
      if (!audioData) {
        return res.status(400).json({ error: "No audio data provided." });
      }
      if (!mimeType) {
        return res.status(400).json({ error: "No MIME type provided." });
      }

      const ai = getGenAI();

      // Format audio as inline base64 data for Gemini API
      const audioPart = {
        inlineData: {
          mimeType,
          data: audioData,
        }
      };

      const promptText = `
        Please review and analyze this audio file thoroughly. This is a song, music clip, or recorded musical theme.
        Provide a deep, expert-level musical commentary, structural analysis, and descriptive metadata.
        Your analysis must include:
        - Song Title Guess / creative title representation (If it's a known commercial track, please identify it. Otherwise, suggest a fitting poetic title based on its tone, style, tempo, or potential lyrics).
        - Estimated Artist / Style influence (e.g. "Modern chill lofi instrumental" or "Classic hard rock style similar to AC/DC" or "Spoken-word ambient soundscape").
        - Primary Genre and multiple detailed Subgenres.
        - Estimated musical Key & Scale (e.g., 'E Major', 'G minor', 'Pentatonic vibe').
        - Estimated Tempo (BPM) as a single integer (e.g. 120).
        - Promotional Mood tags and prominent instruments detected in the audio.
        - Detailed, eloquent Japanese Commentary ('commentaryJa'): This should be at least 3 thoughtful paragraphs or 300 words. Discuss the songwriting structure, rhythm progression, performance quality, mixing balance, and what makes the track special. Keep the tone warm, highly analytical, and poetic.
        - Detailed English Commentary ('commentaryEn'): A perfect English translation/adaptation of the Japanese commentary with matching academic and deep musical insights.
        - Musical structure breakdown: Break down the song's progression (e.g. 'Intro', 'Verse', 'Chorus', 'Build-up', 'Drop', 'Bridge', 'Outro') with estimated timeframes and descriptive commentary in both EN and JP.
        - Recommended Scene: A description in English and Japanese detailing where this song belongs (e.g., study sessions, gaming, indie films, active jogging).
        - Audio Production details: Commentary on acoustic space, stereo imaging, modern/retro mixing elements, and vocal processing in EN and JP.

        Format your entire response strictly as a JSON object matching the requested schema. Do not include markdown codeblocks or outer text. Return *only* valid JSON.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          audioPart,
          { text: promptText }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              artist: { type: Type.STRING },
              genre: { type: Type.STRING },
              subgenres: { type: Type.ARRAY, items: { type: Type.STRING } },
              tempoBpm: { type: Type.INTEGER },
              keyScale: { type: Type.STRING },
              moodVibe: { type: Type.ARRAY, items: { type: Type.STRING } },
              instruments: { type: Type.ARRAY, items: { type: Type.STRING } },
              commentaryJa: { type: Type.STRING },
              commentaryEn: { type: Type.STRING },
              structure: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section: { type: Type.STRING, description: "e.g., Intro, Verse, Chorus, Drop, Outro" },
                    timeRange: { type: Type.STRING, description: "Estimated timestamp, e.g. '0:00 - 0:25' or 'Transition'" },
                    descriptionJa: { type: Type.STRING, description: "Musical breakdown in Japanese" },
                    descriptionEn: { type: Type.STRING, description: "Musical breakdown in English" }
                  },
                  required: ["section", "timeRange", "descriptionJa", "descriptionEn"]
                }
              },
              recommendedSceneJa: { type: Type.STRING },
              recommendedSceneEn: { type: Type.STRING },
              productionNotesJa: { type: Type.STRING },
              productionNotesEn: { type: Type.STRING }
            },
            required: [
              "title", "artist", "genre", "subgenres", "tempoBpm", "keyScale", "moodVibe", "instruments",
              "commentaryJa", "commentaryEn", "structure", "recommendedSceneJa", "recommendedSceneEn",
              "productionNotesJa", "productionNotesEn"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response or empty response returned from the Gemini API model.");
      }

      const parsedJSON = JSON.parse(responseText.trim());
      res.json(parsedJSON);
    } catch (uploadError: any) {
      console.error("Audio Analysis Handler Error:", uploadError);
      res.status(500).json({
        error: uploadError.message || "An error occurred during audio feature analysis. Please try again with a different format or shorter clip."
      });
    }
  });

  // Set up static files / dev Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
