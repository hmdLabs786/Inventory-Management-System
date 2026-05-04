/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  minStockLevel: number;
  price: number;
  unit: string;
  updatedAt: number;
  description?: string;
  imageUrl?: string;
}

export interface StockTransaction {
  id: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  timestamp: number;
  reason: string;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  productName: string;
  type: 'low_stock' | 'out_of_stock' | 'prediction_alert';
  message: string;
  timestamp: number;
  status: 'unread' | 'read' | 'dismissed';
}

export interface PredictionData {
  id: string;
  productId: string;
  suggestedQuantity: number;
  confidence: number;
  predictedOutageDate: number;
  reasoning: string;
  timestamp: number;
}
