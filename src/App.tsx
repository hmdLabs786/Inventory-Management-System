/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  collection, onSnapshot, query, orderBy, addDoc, 
  updateDoc, doc, deleteDoc, writeBatch, serverTimestamp 
} from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth';
import { db, auth, OperationType, handleFirestoreError } from './lib/firebase';
import { Product, StockTransaction, InventoryAlert, PredictionData, User } from './types';
import { predictDemand } from './lib/ai';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import AlertsPanel from './components/AlertsPanel';
import PredictionsPanel from './components/PredictionsPanel';
import { ProductModal, AdjustModal } from './components/Modals';
import { Package, Lock } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dummy_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  
  // Modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const handleOpenModal = () => {
      setEditingProduct(undefined);
      setShowProductModal(true);
    };
    window.addEventListener('open-product-modal', handleOpenModal);
    return () => window.removeEventListener('open-product-modal', handleOpenModal);
  }, []);

  useEffect(() => {
    // We no longer rely on Firebase Auth for the UI state
  }, []);

  useEffect(() => {
    if (!user) return;

    // Listen for products
    const qProducts = query(collection(db, 'products'), orderBy('updatedAt', 'desc'));
    const unsubProducts = onSnapshot(qProducts, (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    }, error => handleFirestoreError(error, OperationType.LIST, 'products'));

    // Listen for transactions
    const qTransactions = query(collection(db, 'transactions'), orderBy('timestamp', 'desc'));
    const unsubTransactions = onSnapshot(qTransactions, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as StockTransaction)));
    }, error => handleFirestoreError(error, OperationType.LIST, 'transactions'));

    // Listen for alerts
    const qAlerts = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'));
    const unsubAlerts = onSnapshot(qAlerts, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryAlert)));
    }, error => handleFirestoreError(error, OperationType.LIST, 'alerts'));

    // Listen for predictions
    const qPredictions = query(collection(db, 'predictions'), orderBy('timestamp', 'desc'));
    const unsubPredictions = onSnapshot(qPredictions, (snap) => {
      setPredictions(snap.docs.map(d => ({ id: d.id, ...d.data() } as PredictionData)));
    }, error => handleFirestoreError(error, OperationType.LIST, 'predictions'));

    return () => {
      unsubProducts();
      unsubTransactions();
      unsubAlerts();
      unsubPredictions();
    };
  }, [user]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    if (!name.trim()) return;

    try {
      // Sign in anonymously to appease Firebase security rules if needed
      await signInAnonymously(auth);
      
      const dummyUser: User = {
        uid: auth.currentUser?.uid || 'dummy-' + Math.random().toString(36).substr(2, 9),
        displayName: name,
        email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.test`,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
      };
      
      setUser(dummyUser);
      localStorage.setItem('dummy_user', JSON.stringify(dummyUser));
    } catch (error) {
      console.error("Auth error:", error);
      // Fallback to dummy only if anonymous sign-in fails
      const dummyUser: User = {
        uid: 'dummy-' + Math.random().toString(36).substr(2, 9),
        displayName: name,
        email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.test`,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
      };
      setUser(dummyUser);
      localStorage.setItem('dummy_user', JSON.stringify(dummyUser));
    }
  };

  const handleLogout = () => {
    signOut(auth).catch(() => {}); // Sign out from anonymous session if it exists
    setUser(null);
    localStorage.removeItem('dummy_user');
  };

  const handleSaveProduct = async (data: Partial<Product>) => {
    try {
      const payload = {
        ...data,
        updatedAt: Date.now(),
      };

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), payload);
      } else {
        await addDoc(collection(db, 'products'), payload);
      }
      setShowProductModal(false);
      setEditingProduct(undefined);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleAdjustStock = async (qty: number, reason: string) => {
    if (!editingProduct) return;
    const batch = writeBatch(db);
    try {
      const newStock = Math.max(0, editingProduct.currentStock + qty);
      
      // Update product
      batch.update(doc(db, 'products', editingProduct.id), {
        currentStock: newStock,
        updatedAt: Date.now()
      });

      // Add transaction record
      const transRef = doc(collection(db, 'transactions'));
      batch.set(transRef, {
        productId: editingProduct.id,
        type: qty > 0 ? 'in' : 'out',
        quantity: Math.abs(qty),
        timestamp: Date.now(),
        reason: reason
      });

      // Handle stock alerts automatically
      if (newStock === 0) {
        const alertRef = doc(collection(db, 'alerts'));
        batch.set(alertRef, {
          productId: editingProduct.id,
          productName: editingProduct.name,
          type: 'out_of_stock',
          message: `${editingProduct.name} is now out of stock!`,
          timestamp: Date.now(),
          status: 'unread'
        });
      } else if (newStock <= editingProduct.minStockLevel) {
        const alertRef = doc(collection(db, 'alerts'));
        batch.set(alertRef, {
          productId: editingProduct.id,
          productName: editingProduct.name,
          type: 'low_stock',
          message: `${editingProduct.name} level is low (${newStock} ${editingProduct.unit} remaining).`,
          timestamp: Date.now(),
          status: 'unread'
        });
      }

      await batch.commit();
      setShowAdjustModal(false);
      setEditingProduct(undefined);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'adjustment_batch');
    }
  };

  const handleGenerateInsights = async () => {
    if (products.length === 0) return;
    setIsGenerating(true);
    try {
      // Pick top products or random ones to generate insights for
      for (const p of products.slice(0, 3)) {
        const productTransactions = transactions.filter(t => t.productId === p.id);
        const prediction = await predictDemand(p, productTransactions);
        if (prediction) {
          await addDoc(collection(db, 'predictions'), prediction);
          
          if (prediction.confidence > 0.7 && prediction.predictedOutageDate < Date.now() + (7 * 24 * 60 * 60 * 1000)) {
            await addDoc(collection(db, 'alerts'), {
              productId: p.id,
              productName: p.name,
              type: 'prediction_alert',
              message: `AI Prediction: Potential stockout in ${Math.round((prediction.predictedOutageDate - Date.now()) / (24*60*60*1000))} days. Suggested reorder: ${prediction.suggestedQuantity}.`,
              timestamp: Date.now(),
              status: 'unread'
            });
          }
        }
      }
    } catch (error) {
       console.error("Insight generation failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateAlertStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'alerts', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `alerts/${id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product? All stock records will remain but the product will be removed from inventory.")) {
       try {
         await deleteDoc(doc(db, 'products', id));
       } catch (error) {
         handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
       }
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -ml-48 -mb-48" />

        <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mb-10 shadow-2xl shadow-indigo-500/30 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Package className="text-white w-8 h-8" />
        </div>
        
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-200 w-full max-w-md text-center relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
          <h1 className="text-4xl font-black mb-2 tracking-tighter text-slate-900">STOCKFLOW AI</h1>
          <p className="text-slate-500 mb-10 font-medium italic">Neural-Powered Logistics Control</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative group">
              <input 
                type="text" 
                name="name"
                required
                placeholder="Enter Command Name"
                className="w-full h-16 px-6 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:border-indigo-500 focus:bg-white outline-none transition-all"
              />
              <div className="absolute top-1/2 right-6 -translate-y-1/2 opacity-20 group-focus-within:opacity-100 transition-opacity">
                <Lock className="w-5 h-5 text-indigo-500" />
              </div>
            </div>
            
            <button 
              type="submit"
              className="w-full h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center gap-4 font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-900/10 group"
            >
              Initialize Node
            </button>
          </form>
          
          <div className="mt-8 flex items-center justify-center gap-1.5 opacity-60">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
              Dev Mode Enabled: Authorization Bypassed
            </p>
          </div>
        </div>

        <div className="mt-8 text-slate-500 text-[10px] font-bold uppercase tracking-widest animate-in fade-in duration-1000 delay-500">
          Global Hub Node: ASIA-SOUTH-1
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout}>
      {activeTab === 'dashboard' && (
        <Dashboard products={products} transactions={transactions} />
      )}
      
      {activeTab === 'inventory' && (
        <InventoryList 
          products={products}
          onAdd={() => { setEditingProduct(undefined); setShowProductModal(true); }}
          onEdit={(p) => { setEditingProduct(p); setShowProductModal(true); }}
          onDelete={handleDeleteProduct}
          onAdjust={(p) => { setEditingProduct(p); setShowAdjustModal(true); }}
        />
      )}

      {activeTab === 'alerts' && (
        <AlertsPanel 
          alerts={alerts}
          onMarkRead={(id) => handleUpdateAlertStatus(id, 'read')}
          onDismiss={(id) => handleUpdateAlertStatus(id, 'dismissed')}
        />
      )}

      {activeTab === 'predictions' && (
        <PredictionsPanel 
          predictions={predictions} 
          products={products}
          isGenerating={isGenerating}
          onRefresh={handleGenerateInsights}
          onReorder={(pId, qty) => {
            const p = products.find(prod => prod.id === pId);
            if (p) {
              setEditingProduct(p);
              setShowAdjustModal(true);
            }
          }}
        />
      )}

      {showProductModal && (
        <ProductModal 
          product={editingProduct}
          onSave={handleSaveProduct}
          onClose={() => setShowProductModal(false)}
        />
      )}

      {showAdjustModal && editingProduct && (
        <AdjustModal 
          product={editingProduct}
          onAdjust={handleAdjustStock}
          onClose={() => setShowAdjustModal(false)}
        />
      )}
    </Layout>
  );
}
