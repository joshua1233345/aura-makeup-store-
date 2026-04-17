/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Search, 
  User, 
  Menu, 
  X, 
  Star, 
  ArrowRight,
  Filter,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Send,
  Loader2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { PRODUCTS } from './constants';
import { Product, CartItem } from './types';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConsultantOpen, setIsConsultantOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewedProduct, setViewedProduct] = useState<Product | null>(null);

  // Consultant Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Good evening. I am Aura. How may I assist your exploration of our midnight collection today?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const categories = ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleConsultantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isAiLoading) return;

    const userText = userInput;
    setUserInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsAiLoading(true);

    try {
      const productContext = PRODUCTS.map(p => `${p.name} (${p.category}): ${p.description}`).join('\n');
      const systemInstruction = `You are Aura, a high-end beauty consultant for "Aura Bloom Boutique". 
      Your personality is "Sophisticated Dark" — elegant, mysterious, calm, and exclusive. 
      Recommend products from this list based on user needs:
      ${productContext}
      If a product isn't in the list, politely explain that we only carry a curated selection but try to suggest the closest alternative from our shop.
      Format your response with short paragraphs and use *product names* where applicable.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...chatMessages.map(m => (m.role === 'ai' ? `Consultant: ${m.text}` : `User: ${m.text}`)).join('\n'), `User: ${userText}`],
        config: {
          systemInstruction
        }
      });

      setChatMessages(prev => [...prev, { role: 'ai', text: response.text || "I'm sorry, I couldn't process that right now." }]);
    } catch (error) {
      console.error('AI Error:', error);
      setChatMessages(prev => [...prev, { role: 'ai', text: "Forgive me, the luminescent field is unstable. Please ask again." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  return (
    <div className="min-h-screen selection:bg-brand-gold selection:text-brand-dark overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-40 bg-brand-dark/90 backdrop-blur-xl border-b border-white/5 px-10 py-8 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <button onClick={() => setIsMenuOpen(true)} className="lg:hidden text-brand-ink hover:text-brand-gold transition-colors">
            <Menu size={24} />
          </button>
          <h1 className="text-3xl font-serif font-light tracking-[0.2em] cursor-pointer text-white" onClick={() => setSelectedCategory('All')}>
            AURA
          </h1>
          <div className="hidden lg:flex items-center gap-10">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[10px] uppercase tracking-[0.2em] transition-all ${
                  selectedCategory === cat ? 'text-brand-gold font-bold' : 'text-brand-ink/40 hover:text-brand-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-2 border-b border-brand-ink/10 pb-1.5 focus-within:border-brand-gold transition-all">
            <Search size={14} className="text-brand-ink/30" />
            <input 
              type="text" 
              placeholder="SEARCH"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-[10px] uppercase tracking-widest outline-none w-24 focus:w-40 transition-all placeholder:text-brand-ink/20"
            />
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative text-brand-ink hover:text-brand-gold transition-colors"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-brand-gold text-brand-dark text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-48 pb-32 px-10 max-w-7xl mx-auto relative">
        <div className="grid lg:grid-cols-[1.2fr,0.8fr] gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
          >
            <span className="text-brand-gold text-xs uppercase tracking-[0.4em] font-medium mb-6 block">The 2024 Edit</span>
            <h2 className="text-7xl md:text-[100px] font-serif font-light leading-[0.9] mb-12 text-white">
              Midnight<br />
              <span className="italic opacity-80">Luminescence</span>
            </h2>
            <p className="text-brand-ink/40 text-lg max-w-lg mb-12 leading-relaxed italic">
              A curated collection of light-refracting pigments designed to adapt to your unique complexion. Crafted in Paris, refined for the night.
            </p>
            <button className="border border-brand-gold text-brand-gold px-10 py-5 rounded-none hover:bg-brand-gold hover:text-brand-dark transition-all flex items-center gap-4 text-xs uppercase tracking-[0.3em] font-medium group">
              Explore the Vault
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="relative aspect-[4/5] overflow-hidden group border border-white/5 bg-brand-card shadow-2xl"
          >
             <div className="absolute top-0 right-0 p-10 z-10">
                <span className="text-[180px] font-serif leading-none text-white/[0.03] select-none">01</span>
             </div>
            <img 
              src="https://images.unsplash.com/photo-1596462502278-27bf8761e463?auto=format&fit=crop&q=80&w=1200" 
              alt="Midnight Beauty"
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-1000 grayscale-[30%]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-brand-dark/20" />
            <div className="absolute bottom-8 left-8 right-8">
                <p className="text-brand-gold text-[10px] uppercase tracking-[0.3em] mb-2">Featured Item</p>
                <h3 className="text-2xl font-serif text-white">Velvet Shadow No. 04</h3>
                <p className="text-brand-ink/40 text-xs italic mt-1">$72.00 — Obsidian Black</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Product Sorting & Stats */}
      <section className="px-10 max-w-7xl mx-auto mb-20 flex flex-col md:row items-center justify-between border-t border-brand-ink/5 pt-10">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <span className="text-[10px] uppercase tracking-[0.2em] text-brand-gold font-bold">Catalogue</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-brand-ink/20">{filteredProducts.length} entries</span>
        </div>
        <div className="flex items-center gap-4">
          <Filter size={14} className="text-brand-gold/50" />
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-transparent text-[10px] uppercase tracking-[0.2em] font-bold outline-none cursor-pointer hover:text-brand-gold transition-colors border-none p-0"
          >
            {categories.map(cat => (
              <option key={cat} value={cat} className="bg-brand-dark text-white">{cat}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Product Grid */}
      <section className="px-10 max-w-7xl mx-auto pb-40">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
          {filteredProducts.map((product, idx) => (
            <motion.div
              layout
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group"
            >
              <div 
                className="relative aspect-[3/4] overflow-hidden mb-8 bg-brand-card border border-white/5"
                onClick={() => setViewedProduct(product)}
              >
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 grayscale-[20%]"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product);
                  }}
                  className="absolute bottom-6 right-6 border border-brand-gold/50 hover:bg-brand-gold hover:text-brand-dark text-brand-gold p-4 rounded-none opacity-0 group-hover:opacity-100 transition-all duration-500"
                >
                  <Plus size={18} />
                </button>
                <div className="absolute top-6 left-6">
                  <span className="text-[9px] uppercase tracking-[0.3em] font-medium text-brand-ink/40">
                    {product.brand}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-start border-b border-brand-ink/5 pb-4">
                <div>
                  <h3 className="text-2xl font-serif mb-2 text-white group-hover:text-brand-gold transition-colors leading-tight">{product.name}</h3>
                  <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.1em] text-brand-ink/30 font-bold">
                    <span>{product.category}</span>
                    <div className="flex items-center gap-1 text-brand-gold/60">
                      <Star size={10} fill="currentColor" />
                      <span>{product.rating}</span>
                    </div>
                  </div>
                </div>
                <span className="text-lg font-serif italic text-brand-gold">${product.price}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Virtual Consultant Button */}
      <button
        onClick={() => setIsConsultantOpen(true)}
        className="fixed bottom-10 left-10 z-40 bg-brand-gold text-brand-dark p-5 rounded-none shadow-2xl hover:scale-105 active:scale-95 transition-all group flex items-center gap-3 overflow-hidden max-w-[64px] hover:max-w-[240px]"
      >
        <Sparkles size={24} className="shrink-0" />
        <span className="whitespace-nowrap font-bold uppercase tracking-[0.2em] text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">Consultant</span>
      </button>

      {/* Consultant Modal */}
      <AnimatePresence>
        {isConsultantOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConsultantOpen(false)}
              className="fixed inset-0 bg-brand-dark/60 backdrop-blur-md z-[70]"
            />
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="fixed bottom-10 left-10 w-[calc(100%-5rem)] max-w-md bg-brand-card border border-white/10 overflow-hidden z-[80] flex flex-col h-[550px]"
            >
              <div className="p-8 bg-brand-paper border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 border border-brand-gold/20 flex items-center justify-center">
                    <Sparkles size={20} className="text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-white">Aura</h3>
                    <p className="text-[9px] uppercase tracking-[0.3em] text-brand-gold/60">Consultant AI</p>
                  </div>
                </div>
                <button onClick={() => setIsConsultantOpen(false)} className="text-brand-ink/40 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-6 py-5 text-sm leading-relaxed border ${
                      msg.role === 'user' 
                      ? 'border-brand-gold/20 bg-brand-gold/5 text-brand-gold' 
                      : 'border-white/5 bg-brand-paper/50 text-white font-serif italic'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="px-6 py-5 border border-white/5 bg-brand-paper/50 flex gap-2">
                       <div className="w-1 h-1 bg-brand-gold rounded-full animate-ping" />
                       <div className="w-1 h-1 bg-brand-gold rounded-full animate-ping delay-75" />
                       <div className="w-1 h-1 bg-brand-gold rounded-full animate-ping delay-150" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleConsultantSubmit} className="p-6 bg-brand-paper border-t border-white/5 flex gap-4">
                <input 
                  type="text" 
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="INQUIRE..."
                  className="flex-1 bg-transparent border-b border-white/10 text-xs uppercase tracking-widest outline-none focus:border-brand-gold transition-colors py-2 placeholder:text-brand-ink/10"
                />
                <button 
                  type="submit"
                  disabled={isAiLoading || !userInput.trim()}
                  className="text-brand-gold hover:scale-110 transition-transform disabled:opacity-20"
                >
                  <Send size={18} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-brand-dark/80 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-full max-w-lg bg-brand-card z-[110] shadow-2xl flex flex-col border-l border-white/10"
            >
              <div className="p-10 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-4xl font-serif text-white flex items-center gap-6">
                  Vault
                  <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">
                    {cartCount} Items
                  </span>
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="text-brand-ink/40 hover:text-white transition-colors">
                  <X size={28} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-10">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                    <ShoppingBag size={64} className="mb-6" />
                    <p className="font-serif text-2xl italic">The vault is currently void.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex gap-8 group">
                      <div className="w-32 h-40 bg-brand-paper border border-white/5 overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all opacity-70 group-hover:opacity-100" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-2">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-serif text-2xl text-white">{item.name}</h4>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-brand-ink/20 hover:text-red-900 transition-colors"
                            >
                              <X size={18} />
                            </button>
                          </div>
                          <p className="text-[9px] text-brand-gold/60 uppercase tracking-[0.3em] font-medium">{item.brand}</p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-6">
                          <div className="flex items-center gap-6 border border-white/10 px-4 py-2">
                            <button onClick={() => updateQuantity(item.id, -1)} className="text-brand-ink/40 hover:text-brand-gold transition-colors">
                              <Minus size={14} />
                            </button>
                            <span className="text-xs font-bold text-white min-w-[1rem] text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="text-brand-ink/40 hover:text-brand-gold transition-colors">
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="font-serif italic text-2xl text-brand-gold">${item.price * item.quantity}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-10 bg-brand-dark/50 border-t border-white/10">
                <div className="flex justify-between items-center mb-10">
                  <span className="text-xs uppercase tracking-[0.3em] text-brand-ink/40">Consolidated Total</span>
                  <span className="font-serif text-4xl text-white font-light">${cartTotal}</span>
                </div>
                <button 
                  disabled={cart.length === 0}
                  className="w-full border border-brand-gold text-brand-gold py-6 font-bold uppercase tracking-[0.4em] text-xs hover:bg-brand-gold hover:text-brand-dark transition-all disabled:opacity-10 disabled:grayscale"
                >
                  Confirm Orders
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-brand-dark/95 backdrop-blur-xl z-[150] lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="fixed inset-0 z-[160] flex flex-col items-center justify-center p-10 space-y-12"
            >
              <button onClick={() => setIsMenuOpen(false)} className="absolute top-12 right-12 text-brand-ink/40 hover:text-white transition-colors">
                 <X size={40} />
              </button>
              <h1 className="text-5xl font-serif text-brand-gold mb-10 tracking-[0.3em]">AURA</h1>
              <div className="space-y-10 text-center">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setIsMenuOpen(false);
                    }}
                    className={`block text-3xl uppercase tracking-[0.3em] font-serif transition-all ${
                      selectedCategory === cat ? 'text-brand-gold' : 'text-brand-ink/20 hover:text-brand-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {viewedProduct && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 md:p-20">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewedProduct(null)}
              className="absolute inset-0 bg-brand-dark/90 backdrop-blur-2xl"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative w-full max-w-6xl bg-brand-card border border-white/5 overflow-hidden shadow-2xl flex flex-col lg:flex-row h-full lg:h-auto lg:max-h-[85vh]"
            >
              <button 
                onClick={() => setViewedProduct(null)}
                className="absolute top-8 right-8 z-10 text-brand-ink/40 hover:text-white transition-colors"
              >
                <X size={32} />
              </button>
              
              <div className="lg:w-[45%] relative bg-brand-paper group">
                <img src={viewedProduct.image} alt={viewedProduct.name} className="w-full h-full object-cover lg:aspect-auto aspect-square grayscale-[20%] group-hover:grayscale-0 transition-all duration-1000" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-card via-transparent to-transparent opacity-80" />
              </div>
              
              <div className="lg:w-[55%] p-10 lg:p-20 flex flex-col overflow-y-auto">
                <span className="text-brand-gold text-xs uppercase tracking-[0.4em] font-medium mb-4">{viewedProduct.brand}</span>
                <h2 className="text-5xl lg:text-7xl font-serif mb-10 leading-[0.9] text-white">{viewedProduct.name}</h2>
                
                <div className="flex items-center gap-8 mb-10 border-y border-white/5 py-6">
                  <div className="flex items-center gap-2 text-brand-gold">
                    <Star size={14} fill="currentColor" />
                    <span className="text-xs font-bold tracking-widest">{viewedProduct.rating}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-brand-ink/30 italic">{viewedProduct.reviews} Verified Inquiries</span>
                </div>
                
                <p className="text-3xl font-serif italic text-white mb-10">${viewedProduct.price}</p>
                <p className="text-brand-ink/50 leading-relaxed mb-12 text-lg italic max-w-lg">
                  {viewedProduct.description}
                </p>

                {viewedProduct.shades && (
                  <div className="mb-14">
                    <p className="text-[10px] uppercase tracking-[0.3em] font-bold mb-6 text-brand-ink/40">Palette Selection</p>
                    <div className="flex flex-wrap gap-4">
                      {viewedProduct.shades.map(shade => (
                        <button 
                          key={shade}
                          className="px-6 py-3 border border-white/10 text-[10px] uppercase tracking-[0.2em] font-bold hover:border-brand-gold hover:text-brand-gold transition-all"
                        >
                          {shade}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => {
                    addToCart(viewedProduct);
                    setViewedProduct(null);
                  }}
                  className="w-full border border-brand-gold text-brand-gold py-6 font-bold uppercase tracking-[0.3em] text-xs hover:bg-brand-gold hover:text-brand-dark transition-all mt-auto"
                >
                  Initiate Acquisition
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="bg-brand-dark border-t border-white/5 py-32 px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-20">
          <div className="md:col-span-2">
            <h2 className="text-5xl font-serif mb-10 tracking-[0.3em] opacity-80 italic">AURA</h2>
            <p className="text-brand-ink/30 max-w-sm mb-12 leading-relaxed text-sm italic">
              Crafting conscious beauty products for the modern soul. Join our collective for seasonal explorations and beauty philosophy.
            </p>
            <div className="flex max-w-sm border-b border-white/10 pb-4 focus-within:border-brand-gold transition-colors">
              <input type="email" placeholder="JOIN THE COLLECTIVE" className="bg-transparent text-[10px] uppercase tracking-[0.3em] w-full outline-none placeholder:text-brand-ink/10" />
              <button className="text-brand-gold ml-4 group">
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-10 text-brand-gold">EXPLORE</h4>
            <ul className="space-y-6 text-[11px] uppercase tracking-[0.2em] text-brand-ink/40">
              <li className="hover:text-brand-gold transition-colors cursor-pointer">The Vault</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Skincare</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Luminescence</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Philosophy</li>
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-10 text-brand-gold">PHILOSOPHY</h4>
            <ul className="space-y-6 text-[11px] uppercase tracking-[0.2em] text-brand-ink/40">
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Ethics</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Logistics</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Enquiries</li>
              <li className="hover:text-brand-gold transition-colors cursor-pointer">Contact</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-40 pt-10 border-t border-white/5 flex flex-col md:row items-center justify-between text-[9px] uppercase tracking-[0.4em] text-brand-ink/20 font-bold">
          <p>Sustainable Packaging & Eco-Luxe Certified</p>
          <div className="flex gap-12 mt-6 md:mt-0">
            <span>© 2024 Aura Beauty Int.</span>
            <span className="hover:text-brand-gold transition-colors cursor-pointer">Instagram — Journal — Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

