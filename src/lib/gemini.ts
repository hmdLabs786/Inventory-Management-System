/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { Product, StockTransaction, PredictionData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function predictDemand(
  product: Product,
  transactions: StockTransaction[]
): Promise<PredictionData | null> {
  try {
    const historicalData = transactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 50) // Last 50 transactions for context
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

Provide your analysis in JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedQuantity: { type: Type.INTEGER, description: "Suggested quantity to reorder" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
            daysUntilOutage: { type: Type.INTEGER, description: "Estimated days until the stock runs out" },
            reasoning: { type: Type.STRING, description: "Justification for the prediction" }
          },
          required: ["suggestedQuantity", "confidence", "daysUntilOutage", "reasoning"]
        }
      }
    });

    const result = JSON.parse(response.text);
    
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
    console.error("Gemini prediction failed:", error);
    return null;
  }
}
