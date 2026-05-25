import { z } from "zod";

export const TicketItemSchema = z.object({
  descripcion: z.string(),
  cantidad: z.number().nullable().optional(),
  precio_unitario: z.number().nullable().optional(),
  subtotal: z.number().nullable().optional(),
});

export const TicketParsedSchema = z.object({
  comercio: z.string().nullable(),
  fecha: z.string().nullable(),     // YYYY-MM-DD
  hora: z.string().nullable().optional(),
  monto_total: z.number().nullable(),
  moneda: z.enum(["MXN", "USD"]).default("MXN"),
  iva: z.number().nullable().optional(),
  subtotal: z.number().nullable().optional(),
  items: z.array(TicketItemSchema).default([]),
  metodo_pago: z.enum(["efectivo", "tarjeta", "transferencia"]).nullable().optional(),
  confianza: z.number().min(0).max(1).default(0),
});

export type TicketParsed = z.infer<typeof TicketParsedSchema>;
export type TicketItem = z.infer<typeof TicketItemSchema>;

export const OCR_SYSTEM_PROMPT = `Eres un extractor de informacion de tickets de compra mexicanos.
Analiza la imagen y devuelve EXCLUSIVAMENTE un JSON valido (sin texto adicional, sin markdown) con esta estructura:
{
  "comercio": "nombre del establecimiento o null",
  "fecha": "YYYY-MM-DD o null",
  "hora": "HH:MM o null",
  "monto_total": numero decimal o null,
  "moneda": "MXN" o "USD",
  "iva": numero decimal o null,
  "subtotal": numero decimal o null,
  "items": [
    { "descripcion": "string", "cantidad": numero, "precio_unitario": numero, "subtotal": numero }
  ],
  "metodo_pago": "efectivo" o "tarjeta" o "transferencia" o null,
  "confianza": numero entre 0 y 1
}

Reglas:
- Si la imagen no es un ticket o no se distingue, devuelve todos los campos en null y confianza 0.
- Para fechas en formato DD/MM/YYYY conviertelas a YYYY-MM-DD.
- Si hay varios totales, usa siempre el "Total" final.
- No inventes datos. Si no estas seguro de un campo, dejalo en null.
- moneda default MXN salvo que veas explicitamente USD/dolares.`;
