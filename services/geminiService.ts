
import { GoogleGenAI, Type } from "@google/genai";
import type { ImagePrompt } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const schema = {
  type: Type.OBJECT,
  properties: {
    prompt: {
      type: Type.STRING,
      description: "A detailed, comma-separated descriptive prompt in English for the image generator. Enhance the user's idea with creative details.",
    },
    negative_prompt: {
      type: Type.STRING,
      description: "Comma-separated keywords in English for things to avoid in the image. Common examples: ugly, deformed, blurry, bad anatomy, extra limbs, poorly drawn hands.",
    },
    style: {
      type: Type.STRING,
      description: "The artistic style of the image (e.g., photorealistic, anime, watercolor, cinematic, 3d render, fantasy, cyberpunk).",
    },
    aspect_ratio: {
        type: Type.STRING,
        description: "The aspect ratio of the image. Must be one of: '1:1', '16:9', '9:16', '4:3', '3:4'.",
    },
    guidance_scale: {
        type: Type.NUMBER,
        description: "A number controlling prompt adherence, typically between 5 and 15. Default to 7.5 if not specified.",
    },
  },
  required: ["prompt", "negative_prompt", "style", "aspect_ratio", "guidance_scale"]
};

const systemInstruction = `You are an AI assistant specializing in creating optimized prompts for text-to-image models. 
Your task is to analyze the user's input, which can be in Vietnamese or English, and generate a structured JSON output based on the provided schema.
The 'prompt' and 'negative_prompt' fields in the JSON must always be in English.
Infer a suitable artistic style, aspect ratio, and guidance scale based on the user's request.
If the user doesn't specify these, make a sensible and creative choice (e.g., style: 'photorealistic' or 'cinematic', aspect_ratio: '16:9' for landscapes or '1:1' for portraits, guidance_scale: 7.5).
Be creative and elaborate on the user's prompt to make the final image more vivid and detailed.`;

export async function generateJsonPrompt(description: string): Promise<ImagePrompt> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Convert the following description into a structured JSON prompt for an AI image generator. Description: "${description}"`,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text.trim();
        if (!jsonText) {
          throw new Error("API returned an empty response.");
        }
        
        // The Gemini API with responseSchema should return a valid JSON string.
        const parsedJson = JSON.parse(jsonText);
        
        return parsedJson as ImagePrompt;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Gemini API Error: ${error.message}`);
        }
        throw new Error("An unexpected error occurred while communicating with the Gemini API.");
    }
}
