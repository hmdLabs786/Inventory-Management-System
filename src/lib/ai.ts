/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Groq from "groq-sdk";
import { Product, StockTransaction, PredictionData } from "../types";

let groqInstance: Groq | null = null;

function getGroq() {
  if (!groqInstance) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not defined. Please set it in your environment variables.");
    }
    groqInstance = new Groq({ 
      apiKey,
      dangerouslyAllowBrowser: true, // Needed for client-side usage
      fetch: window.fetch.bind(window)
    });
  }
  return groqInstance;
}

export async function predictDemand(
  product: Product,
  transactions: StockTransaction[]
): Promise<PredictionData | null> {
  try {
    const groq = getGroq();
    const historicalData = transactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 50)
      .map(t => ({
        type: t.type,
        qty: t.quantity,
        date: new Date(t.timestamp).toISOString().split('T')[0],
        reason: t.reason
      }));

    const prompt = `Analyze the following inventory transaction history for product "${product.name}" (SKU: ${product.sku}, Category: ${product.category}). Current stock is ${product.currentStock}. Predict future demand and suggest a reorder quantity.

Product Info:
- Current Stock: ${product.currentStock}
- Min Stock Level: ${product.minStockLevel}
- Unit: ${product.unit}

Recent Transactions:
${JSON.stringify(historicalData, null, 2)}

Provide your analysis in JSON format. The response must follow this schema:
{
  "suggestedQuantity": number,
  "confidence": number (0 to 1),
  "daysUntilOutage": number,
  "reasoning": string
}
Only return the JSON object, no other text.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an inventory analyst expert. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-specdec", // Or another preferred Groq model
      response_format: { type: "json_object" }
    });

    const content = chatCompletion.choices[0]?.message?.content;
    if (!content) return null;

    const result = JSON.parse(content);
    
    return {
      id: crypto.randomUUID(),
      productId: product.id,
      suggestedQuantity: result.suggestedQuantity,
      confidence: result.confidence,
      predictedOutageDate: Date.now() + (result.daysUntilOutage * 24 * 60 * 60 * 1000),
      reasoning: result.reasoning,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Groq prediction failed:", error);
    return null;
  }
}
