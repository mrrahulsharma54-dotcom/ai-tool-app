import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoints
  app.post('/api/generate', async (req, res) => {
    try {
      const { systemPrompt, userInput, outputType = 'text' } = req.body;

      if (!userInput) {
        return res.status(400).json({ error: 'User input is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'Gemini API key is not configured' });
      }

      const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });

      if (outputType === 'image') {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: {
            parts: [
              { text: systemPrompt ? `${systemPrompt}\n\n${userInput}` : userInput }
            ]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1",
              imageSize: "1K"
            }
          }
        });
        
        let imageUrl = '';
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64EncodeString}`;
            break;
          }
        }
        
        if (!imageUrl) {
          return res.status(500).json({ error: 'Empty image response from Gemini' });
        }
        
        res.json({ output: `![Generated Image](${imageUrl})` });
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: userInput,
          config: systemPrompt ? { systemInstruction: systemPrompt } : undefined,
        });

        if (!response.text) {
          return res.status(500).json({ error: 'Empty response from Gemini' });
        }

        res.json({ output: response.text });
      }
    } catch (error) {
      console.error('Error generating AI response:', error);
      res.status(500).json({ error: 'Failed to generate AI response' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
