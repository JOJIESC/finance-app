import "server-only";
import { GoogleGenerativeAI, type Part } from "@google/generative-ai";
import { OCR_SYSTEM_PROMPT, TicketParsedSchema, type TicketParsed } from "./ticket-schema";

let _client: GoogleGenerativeAI | null = null;
function client(): GoogleGenerativeAI {
  if (!_client) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY no configurada");
    _client = new GoogleGenerativeAI(key);
  }
  return _client;
}

export async function ocrTicket(imagenBase64: string, mimeType: string = "image/jpeg"): Promise<TicketParsed> {
  const model = client().getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: OCR_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0,
    },
  });

  const parts: Part[] = [
    { inlineData: { mimeType, data: imagenBase64 } },
    { text: "Extrae la informacion de este ticket." },
  ];

  const result = await model.generateContent(parts);
  const text = result.response.text();

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error(`Gemini devolvio respuesta no-JSON: ${text.slice(0, 200)}`);
  }

  return TicketParsedSchema.parse(raw);
}
