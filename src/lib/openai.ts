import OpenAI from "openai";
import { z } from "zod";

const receiptSchema = z.object({
  merchant: z.string().optional(),
  date: z.string().optional(),
  currency: z.string().default("USD"),
  items: z.array(
    z.object({
      name: z.string(),
      amount: z.number(),
      quantity: z.number().optional(),
    })
  ),
  subtotal: z.number().optional(),
  tax: z.number().optional(),
  tip: z.number().optional(),
  total: z.number(),
});

export type ReceiptData = z.infer<typeof receiptSchema>;

function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ apiKey });
}

export async function analyzeReceiptImage(
  imageBase64: string,
  mimeType: string
): Promise<ReceiptData> {
  const openai = getOpenAI();

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You extract structured data from receipt images for an expense splitting app.
Return ONLY valid JSON matching this schema:
{
  "merchant": string (optional),
  "date": string ISO date if visible (optional),
  "currency": "USD" | "EUR" | etc,
  "items": [{ "name": string, "amount": number, "quantity": number optional }],
  "subtotal": number optional,
  "tax": number optional,
  "tip": number optional,
  "total": number (required)
}
Amounts are in the receipt's currency as decimal numbers (e.g. 12.99).`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
          {
            type: "text",
            text: "Extract all line items and the total from this receipt.",
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");

  const parsed = JSON.parse(content);
  return receiptSchema.parse(parsed);
}
