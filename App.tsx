import React, { useState, useRef } from 'react';
import { PRODUCTS } from './constants';
import { Plus, Minus, X, Printer } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  qty: number;
}

interface ReceiptData {
  orderNumber: number;
  authCode: string;
  hour: string;
  minute: string;
  method: string;
  products: string[];
}

const App: React.FC = () => {
  const [deliveryHour, setDeliveryHour] = useState<string>('');
  const [deliveryMinute, setDeliveryMinute] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<string>('card');
  
  // Card fields state
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const addProduct = (productName: string) => {
    if (!productName) return;

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(item => item.name === productName);
      if (existingItemIndex >= 0) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].qty += 1;
        return newCart;
      } else {
        return [...prevCart, { id: Math.random().toString(36).substr(2, 9), name: productName, qty: 1 }];
      }
    });
    setSelectedProduct('');
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === id) {
          return { ...item, qty: item.qty + delta };
        }
        return item;
      }).filter(item => item.qty > 0);
    });
  };

  const removeItem = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!deliveryHour || !deliveryMinute || cart.length === 0) {
      alert("Per favore compila l'orario e aggiungi almeno un prodotto.");
      return;
    }

    const orderNumber = Math.floor(Math.random() * 1000000);
    const authCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const productLines = cart.map(item => `${item.name} x${item.qty}`);

    setReceipt({
      orderNumber,
      authCode,
      hour: deliveryHour,
      minute: deliveryMinute,
      method: paymentMethod === 'card' ? 'Carta di Credito' : 'POS',
      products: productLines
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (receipt) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
        <h2 className="text-2xl font-bold text-green-600 mb-4">Ordine Confermato ✅</h2>
        
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 p-6 text-left font-mono text-sm mb-6 space-y-2">
          <p className="font-bold text-center border-b border-dashed border-gray-300 pb-2 mb-2">SCONTRINO CARTACEO</p>
          <p>Numero Ordine: {receipt.orderNumber}</p>
          <p>Codice Autenticazione: {receipt.authCode}</p>
          <p>Ora ritiro: {receipt.hour}:{receipt.minute}</p>
          <p>Metodo di pagamento: {receipt.method}</p>
          <div className="mt-2">
            <p className="font-bold">Prodotti:</p>
            <ul className="list-disc list-inside pl-1">
              {receipt.products.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <p className="text-center border-t border-dashed border-gray-300 pt-2 mt-4">
            Grazie per aver scelto DeliVerri 🍽️
          </p>
        </div>

        <button 
          onClick={handlePrint}
          className="w-full py-3 px-4 bg-[#ff6f61] hover:bg-[#e85c50] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Printer size={20} />
          Stampa Scontrino
        </button>
        
        <button 
          onClick={() => { setReceipt(null); setCart([]); setDeliveryHour(''); setDeliveryMinute(''); setCardNumber(''); setExpiry(''); setCvv(''); }}
          className="mt-4 text-gray-500 hover:text-gray-700 underline text-sm"
        >
          Nuovo Ordine
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
      <h1 className="text-3xl font-bold text-[#ff6f61] text-center mb-6">DeliVerri 🍽️</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Time Selection */}
        <div>
          <label className="block font-bold text-gray-700 mb-2">Ora del servizio:</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="8"
              max="17"
              placeholder="HH"
              required
              value={deliveryHour}
              onChange={(e) => setDeliveryHour(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition"
            />
            <span className="font-bold text-gray-500">:</span>
            <input
              type="number"
              min="0"
              max="59"
              step="1"
              placeholder="MM"
              required
              value={deliveryMinute}
              onChange={(e) => setDeliveryMinute(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition"
            />
          </div>
        </div>

        {/* Product Selection */}
        <div>
          <label htmlFor="productSelect" className="block font-bold text-gray-700 mb-2">Aggiungi prodotto:</label>
          <select
            id="productSelect"
            value={selectedProduct}
            onChange={(e) => {
                addProduct(e.target.value);
            }}
            className="w-full p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition bg-white"
          >
            <option value="">-- Seleziona un prodotto --</option>
            {PRODUCTS.map((prod) => (
              <option key={prod} value={prod}>{prod}</option>
            ))}
          </select>
        </div>

        {/* Products List */}
        {cart.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-2 space-y-2 max-h-60 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between bg-white p-2 rounded shadow-sm border border-gray-100">
                <span className="text-sm font-medium text-gray-800 flex-1 truncate mr-2" title={item.name}>
                  {item.name}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                   <span className="text-sm font-bold w-6 text-center">{item.qty}</span>
                   <button 
                     type="button" 
                     onClick={() => updateQty(item.id, 1)}
                     className="p-1 bg-green-500 text-white rounded hover:bg-green-600 transition"
                   >
                     <Plus size={14} />
                   </button>
                   <button 
                     type="button" 
                     onClick={() => updateQty(item.id, -1)}
                     className="p-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                   >
                     <Minus size={14} />
                   </button>
                   <button 
                     type="button" 
                     onClick={() => removeItem(item.id)}
                     className="p-1 bg-gray-400 text-white rounded hover:bg-gray-500 transition ml-1"
                   >
                     <X size={14} />
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payment Method */}
        <div>
          <label htmlFor="paymentMethod" className="block font-bold text-gray-700 mb-2">Metodo di pagamento:</label>
          <select
            id="paymentMethod"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition bg-white"
          >
            <option value="card">Carta di Credito</option>
            <option value="pos">POS</option>
          </select>
        </div>

        {/* Dynamic Payment Fields */}
        {paymentMethod === 'card' ? (
          <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-300">
            <input
              type="text"
              placeholder="Numero Carta"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition"
            />
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="MM/AA"
                required
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-1/2 p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition"
              />
              <input
                type="text"
                placeholder="CVV"
                required
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                className="w-1/2 p-3 rounded-lg border border-gray-300 focus:border-[#ff6f61] focus:ring-2 focus:ring-[#ff6f61] focus:ring-opacity-50 outline-none transition"
              />
            </div>
          </div>
        ) : (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-blue-800 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <p>Pagamento tramite POS: inserire la carta nel terminale o appoggiare la carta contactless e confermare.</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3 bg-[#ff6f61] hover:bg-[#e85c50] text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
        >
          Invia Ordine
        </button>
      </form>
    </div>
  );
};

export default App;