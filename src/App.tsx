/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Share2, 
  Copy, 
  Search, 
  Moon, 
  Sun, 
  Sparkles, 
  Home, 
  FolderClosed, 
  Info, 
  Download, 
  Sliders, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Quote as QuoteIcon, 
  Layers, 
  Smartphone, 
  ShieldCheck, 
  MessageSquare, 
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import quotesData from './quotes.json';

interface Quote {
  id: number;
  quote: string;
  author: string;
  category: string;
  likes: number;
}

const CATEGORY_FOLDERS = [
  { name: "صبح بخیر", icon: "🌅", desc: "نئے دن کی خوبصورت شروعات" },
  { name: "مثبت سوچ", icon: "💡", desc: "امید اور حوصلہ افزا خیالات" },
  { name: "رشتوں کی قدر", icon: "❤️", desc: "محبت، احترام اور تعلقات" },
  { name: "صبر و شکر", icon: "🤲", desc: "سکون اور قلبی اطمینان" },
  { name: "زندگی کی حقیقتیں", icon: "⏳", desc: "وقت اور حقیقت کے سبق" },
  { name: "اقوالِ زریں", icon: "✨", desc: "بزرگوں اور حکماء کی باتیں" },
  { name: "پسندیدہ", icon: "⭐", desc: "آپ کی محفوظ کردہ باتیں" },
];

const GRADIENT_PRESETS = [
  { id: 'royal-night', name: 'شاہی رات', style: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 50%, #0f172a 100%)' },
  { id: 'emerald-gold', name: 'زمرد و سونا', style: 'linear-gradient(135deg, #064e3b 0%, #0f766e 50%, #b45309 100%)' },
  { id: 'rose-twilight', name: 'شفقِ گلاب', style: 'linear-gradient(135deg, #881337 0%, #701a75 50%, #be123c 100%)' },
  { id: 'oceanic-mist', name: 'نیلا سمندر', style: 'linear-gradient(135deg, #172554 0%, #0369a1 50%, #1e293b 100%)' },
  { id: 'velvet-sunset', name: 'خوبصورت شام', style: 'linear-gradient(135deg, #4c0519 0%, #78350f 50%, #3b0764 100%)' },
  { id: 'classic-noir', name: 'پرسکون سیاہ', style: 'linear-gradient(135deg, #18181b 0%, #134e4a 50%, #09090b 100%)' },
  { id: 'pure-black', name: 'خالص سیاہ', style: '#000000' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'folders' | 'more'>('home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('sada_batain_dark') === 'true';
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Folder view state
  const [activeFolder, setActiveFolder] = useState<string | null>(null);

  // Favorites state
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('sada_batain_favs');
      return saved ? JSON.parse(saved) : [1, 6, 14, 22];
    } catch {
      return [1, 6, 14, 22];
    }
  });

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Carousel State for Home Screen (10 Featured Cards)
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const featured10Quotes = (quotesData as Quote[]).slice(0, 10);

  // Modal / Photo Maker State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [activeQuoteForPhoto, setActiveQuoteForPhoto] = useState<Quote | null>(null);
  const [photoAspectRatio, setPhotoAspectRatio] = useState<'9:16' | '1:1' | '4:5'>('1:1');
  const [photoFontSize, setPhotoFontSize] = useState<number>(24);
  const [photoGradientIndex, setPhotoGradientIndex] = useState<number>(0);
  const [customHandle, setCustomHandle] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Modals in More Screen
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState<boolean>(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);
  const [feedbackText, setFeedbackText] = useState<string>('');

  const cardPreviewRef = useRef<HTMLDivElement>(null);

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('sada_batain_dark', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('sada_batain_dark', 'false');
    }
  }, [darkMode]);

  // Save favorites
  useEffect(() => {
    localStorage.setItem('sada_batain_favs', JSON.stringify(favorites));
  }, [favorites]);

  // Toast auto-hide
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      if (prev.includes(id)) {
        showToast('پسندیدہ سے ہٹا دیا گیا');
        return prev.filter(item => item !== id);
      } else {
        showToast('پسندیدہ میں شامل کر دیا گیا! ❤️');
        return [...prev, id];
      }
    });
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('متن کامیابی سے کاپی ہو گیا! 📋');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openPhotoMaker = (quote: Quote) => {
    setActiveQuoteForPhoto(quote);
    setIsModalOpen(true);
  };

  const renderQuoteToCanvas = async (): Promise<string> => {
    await document.fonts.ready;

    const canvas = document.createElement('canvas');
    const width = 1080;
    let height = 1080;
    if (photoAspectRatio === '9:16') height = 1920;
    else if (photoAspectRatio === '4:5') height = 1350;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');

    // 1. Draw Background
    const currentPreset = GRADIENT_PRESETS[photoGradientIndex];
    if (currentPreset.id === 'pure-black') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      if (currentPreset.id === 'royal-night') {
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(0.5, '#581c87');
        grad.addColorStop(1, '#0f172a');
      } else if (currentPreset.id === 'emerald-gold') {
        grad.addColorStop(0, '#064e3b');
        grad.addColorStop(0.5, '#0f766e');
        grad.addColorStop(1, '#b45309');
      } else if (currentPreset.id === 'rose-twilight') {
        grad.addColorStop(0, '#881337');
        grad.addColorStop(0.5, '#701a75');
        grad.addColorStop(1, '#be123c');
      } else if (currentPreset.id === 'oceanic-mist') {
        grad.addColorStop(0, '#172554');
        grad.addColorStop(0.5, '#0369a1');
        grad.addColorStop(1, '#1e293b');
      } else if (currentPreset.id === 'velvet-sunset') {
        grad.addColorStop(0, '#4c0519');
        grad.addColorStop(0.5, '#78350f');
        grad.addColorStop(1, '#3b0764');
      } else if (currentPreset.id === 'classic-noir') {
        grad.addColorStop(0, '#18181b');
        grad.addColorStop(0.5, '#134e4a');
        grad.addColorStop(1, '#09090b');
      } else {
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Draw Center Watermark Logo
    try {
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        logoImg.onload = resolve;
        logoImg.onerror = reject;
        logoImg.src = '/logo.png';
      });
      const logoSize = width * 0.5;
      const logoX = (width - logoSize) / 2;
      const logoY = (height - logoSize) / 2;
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
      ctx.restore();
    } catch (e) {
      console.warn('Watermark logo load failed', e);
    }

    // 3. Draw Header (Category pill on right in RTL)
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    
    ctx.font = '28px "Noto Nastaliq Urdu", serif';
    const catText = activeQuoteForPhoto?.category || '';
    const catMetrics = ctx.measureText(catText);
    const paddingX = 36;
    const pillWidth = catMetrics.width + paddingX * 2;
    const pillHeight = 56;
    const pillX = width - 80 - pillWidth;
    const pillY = 80;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillWidth, pillHeight, 28);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(catText, pillX + pillWidth - paddingX, pillY + 38);

    // 4. Draw Quote Text (wrapped with proper line height)
    const quoteText = `"${activeQuoteForPhoto?.quote || ''}"`;
    const baseFontSize = photoFontSize * 2.2;
    ctx.font = `${baseFontSize}px 'Noto Nastaliq Urdu', serif`;
    ctx.textAlign = 'center';
    
    const maxWidth = width - 160;
    const words = quoteText.split(' ');
    let lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        lines.push(currentLine);
        currentLine = words[i] + ' ';
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);

    const lineHeight = baseFontSize * 1.8;
    const totalTextHeight = lines.length * lineHeight;
    
    const authorFontSize = baseFontSize * 0.7;
    const authorSpacing = 40;
    const authorText = `— ${activeQuoteForPhoto?.author || ''}`;

    const blockHeight = totalTextHeight + authorSpacing + authorFontSize;
    let startY = (height - blockHeight) / 2 + baseFontSize;

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].trim(), width / 2, startY + (i * lineHeight));
    }

    ctx.font = `${authorFontSize}px 'Noto Nastaliq Urdu', serif`;
    ctx.fillStyle = '#fde047';
    ctx.fillText(authorText, width / 2, startY + (lines.length * lineHeight) + authorSpacing);

    ctx.restore();

    // 5. Footer Watermark
    ctx.save();
    ctx.direction = 'rtl';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, height - 120);
    ctx.lineTo(width - 80, height - 120);
    ctx.stroke();

    ctx.font = '26px "Noto Nastaliq Urdu", serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    
    ctx.textAlign = 'right';
    const footerLeftText = customHandle ? customHandle : 'سادہ باتیں ایپ';
    ctx.fillText(footerLeftText, width - 80, height - 65);

    ctx.textAlign = 'left';
    ctx.fillText('Sada Batain', 80, height - 65);
    ctx.restore();

    return canvas.toDataURL('image/png');
  };

  const handleDownloadImage = async () => {
    setIsGenerating(true);
    try {
      const dataUrl = await renderQuoteToCanvas();
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `sada-batain-${Date.now()}.png`;
      link.click();
      showToast('تصویر کامیابی سے ڈاؤن لوڈ ہو گئی! 📥');
    } catch (error) {
      console.error(error);
      showToast('تصویر بنانے میں خرابی پیش آئی');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWebShare = async () => {
    setIsGenerating(true);
    try {
      const dataUrl = await renderQuoteToCanvas();
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'sada-batain.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'سادہ باتیں',
          text: activeQuoteForPhoto?.quote || 'سادہ باتیں ایپ',
          files: [file],
        });
        showToast('کامیابی سے شیئر کر دیا گیا! 🚀');
      } else if (navigator.share) {
        await navigator.share({
          title: 'سادہ باتیں',
          text: activeQuoteForPhoto?.quote || 'سادہ باتیں ایپ',
          url: window.location.href,
        });
        showToast('شیئر ہو گیا!');
      } else {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `sada-batain-${Date.now()}.png`;
        link.click();
        showToast('تصویر ڈاؤن لوڈ کر دی گئی ہے');
      }
    } catch (error) {
      console.error(error);
      showToast('شیئرنگ منسوخ یا غیر تعاون یافتہ ہے');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShareApp = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'سادہ باتیں (Sada Batain)',
          text: 'دل کو چھو لینے والے اردو اقوال اور فوٹو میکر ایپ ڈاؤن لوڈ کریں!',
          url: window.location.href,
        });
        showToast('شکریہ شیئر کرنے پر!');
      } catch {
        // cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('ایپ کا لنک کاپی ہو گیا! 🔗');
    }
  };

  const filteredQuotes = (quotesData as Quote[]).filter(item => {
    if (!searchQuery) return true;
    return item.quote.includes(searchQuery) || item.author.includes(searchQuery) || item.category.includes(searchQuery);
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-['Noto_Nastaliq_Urdu'] transition-colors duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 bg-teal-600 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 text-sm font-bold animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-md border border-teal-500/30">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" crossOrigin="anonymous" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-teal-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
                سادہ باتیں
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">دل کو چھو لینے والے اقوال</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-sm"
              title="موڈ تبدیل کریں"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 pb-28">
        
        {/* ================= SCREEN 1: HOME (ONLY 10 SWIPEABLE CARDS CAROUSEL) ================= */}
        {activeTab === 'home' && (
          <div className="flex flex-col items-center justify-center min-h-[75vh]">
            <div className="w-full max-w-lg space-y-4">
              
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">آج کی 10 خاص باتیں</h2>
                </div>
                <span className="text-xs font-mono text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800 shadow-sm">
                  {carouselIndex + 1} / {featured10Quotes.length}
                </span>
              </div>

              {/* Swipeable Card Carousel */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-purple-800 to-indigo-950 text-white p-6 md:p-8 shadow-2xl border border-teal-500/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="min-h-[220px] flex flex-col justify-between relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold backdrop-blur-sm border border-amber-500/30">
                      {featured10Quotes[carouselIndex].category}
                    </span>
                    <QuoteIcon className="w-8 h-8 opacity-30 fill-white" />
                  </div>

                  <p className="text-lg md:text-2xl leading-relaxed my-4 font-medium text-amber-50 text-center">
                    "{featured10Quotes[carouselIndex].quote}"
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-4">
                    <span className="text-xs text-teal-200">— {featured10Quotes[carouselIndex].author}</span>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleFavorite(featured10Quotes[carouselIndex].id)}
                        className={`p-2.5 rounded-full transition-all ${
                          favorites.includes(featured10Quotes[carouselIndex].id) 
                            ? 'bg-rose-500 text-white shadow-lg' 
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                        title="پسندیدہ"
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(featured10Quotes[carouselIndex].id) ? 'fill-white' : ''}`} />
                      </button>
                      <button
                        onClick={() => copyToClipboard(featured10Quotes[carouselIndex].quote, featured10Quotes[carouselIndex].id)}
                        className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                        title="کاپی کریں"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openPhotoMaker(featured10Quotes[carouselIndex])}
                        className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>فوٹو بنائیں</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Carousel Navigation Arrows */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setCarouselIndex(prev => (prev === 0 ? featured10Quotes.length - 1 : prev - 1))}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>پچھلی</span>
                  </button>

                  {/* Pagination Dots */}
                  <div className="flex items-center gap-1.5 overflow-x-auto max-w-[200px] px-2">
                    {featured10Quotes.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCarouselIndex(idx)}
                        className={`h-2 rounded-full transition-all ${
                          carouselIndex === idx ? 'w-6 bg-amber-400' : 'w-2 bg-white/30'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => setCarouselIndex(prev => (prev === featured10Quotes.length - 1 ? 0 : prev + 1))}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    <span>اگلی</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ================= SCREEN 2: FOLDERS / CATEGORIES ================= */}
        {activeTab === 'folders' && (
          <div className="space-y-6">
            
            {activeFolder ? (
              /* Inside a Specific Folder */
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveFolder(null)}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">{activeFolder}</h2>
                      <p className="text-xs text-slate-400">مجموعہ اور اقوال</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    {activeFolder === 'پسندیدہ' 
                      ? favorites.length 
                      : (quotesData as Quote[]).filter(q => q.category === activeFolder).length} اقوال
                  </span>
                </div>

                {/* Quotes List in Folder */}
                <div className="space-y-4">
                  {(() => {
                    const list = activeFolder === 'پسندیدہ'
                      ? (quotesData as Quote[]).filter(q => favorites.includes(q.id))
                      : (quotesData as Quote[]).filter(q => q.category === activeFolder);

                    if (list.length === 0) {
                      return (
                        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                          <p className="text-sm text-slate-500">اس فولڈر میں فی الحال کوئی بات موجود نہیں ہے۔</p>
                        </div>
                      );
                    }

                    return list.map(item => {
                      const isFav = favorites.includes(item.id);
                      const isCopied = copiedId === item.id;
                      return (
                        <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs px-2.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-semibold">{item.category}</span>
                            <span className="text-xs text-slate-400">— {item.author}</span>
                          </div>
                          <p className="text-base md:text-lg mb-4 text-slate-800 dark:text-slate-200 font-medium">"{item.quote}"</p>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex gap-2">
                              <button onClick={() => toggleFavorite(item.id)} className={`p-2 rounded-xl text-xs flex items-center gap-1 ${isFav ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                                <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                                <span className="hidden sm:inline">{isFav ? 'پسندیدہ' : 'پسند کریں'}</span>
                              </button>
                              <button onClick={() => copyToClipboard(item.quote, item.id)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1">
                                {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                <span className="hidden sm:inline">{isCopied ? 'کاپی' : 'کاپی'}</span>
                              </button>
                            </div>
                            <button onClick={() => openPhotoMaker(item)} className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-purple-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
                              <Share2 className="w-3.5 h-3.5" />
                              <span>فوٹو بنائیں</span>
                            </button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : (
              /* Folders Grid */
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-teal-700 via-purple-800 to-indigo-900 rounded-3xl p-6 text-white shadow-lg">
                  <h2 className="text-xl font-bold mb-1">اقوال کے فولڈرز</h2>
                  <p className="text-xs text-teal-200">مختلف موضوعات کے حساب سے دلکش باتیں اور اقوال</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {CATEGORY_FOLDERS.map((folder) => {
                    const count = folder.name === 'پسندیدہ' 
                      ? favorites.length 
                      : (quotesData as Quote[]).filter(q => q.category === folder.name).length;

                    return (
                      <div
                        key={folder.name}
                        onClick={() => setActiveFolder(folder.name)}
                        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/50 flex items-center justify-center text-2xl shadow-inner border border-teal-100 dark:border-teal-900">
                            {folder.icon}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 transition-colors">
                              {folder.name}
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">{folder.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {count}
                          </span>
                          <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ================= SCREEN 3: MORE & ABOUT ================= */}
        {activeTab === 'more' && (
          <div className="space-y-6">
            
            {/* About App Card */}
            <div className="bg-gradient-to-br from-purple-800 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg border border-teal-400/40">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" crossOrigin="anonymous" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">سادہ باتیں (Sada Batain)</h2>
                  <p className="text-xs text-purple-200">ورژن 2.0 (PWA موبائل ایپ)</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-purple-100/90 mb-6">
                یہ ایپ روزمرہ کی زندگی میں سکون، مثبت سوچ، اور رہنمائی فراہم کرنے والے خوبصورت اردو اقوال، اشعار اور روزانہ کی سادہ باتوں کا بہترین مجموعہ ہے۔ فوٹو میکر کی مدد سے آپ اپنی پسندیدہ بات کو کسی بھی سوشل میڈیا سائز میں ڈاؤن لوڈ اور شیئر کر سکتے ہیں۔
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleShareApp}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                >
                  <Share2 className="w-4 h-4" />
                  <span>ایپ دوستوں کو شیئر کریں</span>
                </button>
              </div>
            </div>

            {/* Menu Options */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              
              <button
                onClick={() => setIsFeedbackModalOpen(true)}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-right"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">رائے دیں / رابطہ</h3>
                    <p className="text-xs text-slate-400">اپنی قیمتی آراء یا تجاویز ہم تک پہنچائیں</p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-400" />
              </button>

              <button
                onClick={() => setIsPrivacyModalOpen(true)}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-right"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">پرائیویسی پالیسی</h3>
                    <p className="text-xs text-slate-400">ڈیٹا کی حفاظت اور رازداری سے متعلق معلومات</p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-400" />
              </button>

              <div className="p-4 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">آف لائن سپورٹ (PWA)</h3>
                    <p className="text-xs text-slate-400">یہ ایپ انٹرنیٹ کے بغیر بھی بہترین کام کرتی ہے</p>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">فعال</span>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* ================= FIXED BOTTOM NAVIGATION BAR (3 Tabs) ================= */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 py-2 shadow-lg">
        <div className="max-w-md mx-auto flex items-center justify-around">
          
          <button
            onClick={() => { setActiveTab('home'); setActiveFolder(null); }}
            className={`flex flex-col items-center gap-1 py-1 px-5 rounded-2xl transition-all ${
              activeTab === 'home'
                ? 'text-teal-600 dark:text-teal-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px]">ہوم</span>
          </button>

          <button
            onClick={() => setActiveTab('folders')}
            className={`flex flex-col items-center gap-1 py-1 px-5 rounded-2xl transition-all ${
              activeTab === 'folders'
                ? 'text-teal-600 dark:text-teal-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <FolderClosed className="w-5 h-5" />
            <span className="text-[11px]">فولڈرز</span>
          </button>

          <button
            onClick={() => { setActiveTab('more'); setActiveFolder(null); }}
            className={`flex flex-col items-center gap-1 py-1 px-5 rounded-2xl transition-all ${
              activeTab === 'more'
                ? 'text-teal-600 dark:text-teal-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Info className="w-5 h-5" />
            <span className="text-[11px]">مزید</span>
          </button>

        </div>
      </nav>

      {/* ================= PHOTO MAKER & RESIZER MODAL ================= */}
      {isModalOpen && activeQuoteForPhoto && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-5 md:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[95vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>فوٹو میکر اور اسٹیٹس اسٹوڈیو</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Customizer Controls */}
            <div className="space-y-4 mb-5 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-xs">
              
              {/* Aspect Ratio Buttons */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-teal-600" />
                  <span>سائز / تناسب (Aspect Ratio)</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPhotoAspectRatio('9:16')}
                    className={`py-2 px-2 rounded-xl font-medium border text-center transition-all ${
                      photoAspectRatio === '9:16'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    ٹک ٹاک (9:16)
                  </button>
                  <button
                    onClick={() => setPhotoAspectRatio('1:1')}
                    className={`py-2 px-2 rounded-xl font-medium border text-center transition-all ${
                      photoAspectRatio === '1:1'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    فیس بک (1:1)
                  </button>
                  <button
                    onClick={() => setPhotoAspectRatio('4:5')}
                    className={`py-2 px-2 rounded-xl font-medium border text-center transition-all ${
                      photoAspectRatio === '4:5'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    پورٹریٹ (4:5)
                  </button>
                </div>
              </div>

              {/* Background Gradient Presets */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-600" />
                  <span>پس منظر کے رنگ (Background Gradient)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GRADIENT_PRESETS.map((grad, idx) => (
                    <button
                      key={grad.id}
                      onClick={() => setPhotoGradientIndex(idx)}
                      style={{ 
                        background: grad.style, 
                        borderColor: grad.id === 'pure-black' ? '#1f1f1f' : undefined 
                      }}
                      className={`h-10 px-3 rounded-xl font-bold text-xs text-white border border-white/20 transition-all flex items-center justify-between gap-2 shadow-sm ${
                        photoGradientIndex === idx ? 'ring-2 ring-amber-400 scale-105 shadow-md' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      <span>{grad.name}</span>
                      <span 
                        className="w-4 h-4 rounded-full border border-white/40 shadow-inner flex-shrink-0" 
                        style={{ background: grad.style }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-600" />
                    <span>متن کا سائز (Font Size)</span>
                  </label>
                  <span className="text-slate-500 font-mono">{photoFontSize}px</span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="36"
                  value={photoFontSize}
                  onChange={(e) => setPhotoFontSize(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              {/* Custom Handle Input */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <span>اپنا نام یا آئی ڈی لکھیں (اختیاری)</span>
                </label>
                <input
                  type="text"
                  value={customHandle}
                  onChange={(e) => setCustomHandle(e.target.value)}
                  placeholder="مثلا: @TikTokID یا آپ کا نام"
                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
                />
              </div>

            </div>

            {/* Card Preview Container */}
            <div className="flex justify-center mb-5 overflow-hidden">
              <div 
                ref={cardPreviewRef}
                style={{ 
                  background: GRADIENT_PRESETS[photoGradientIndex].style, 
                  direction: 'rtl', 
                  color: '#ffffff',
                  fontFamily: '"Noto Nastaliq Urdu", serif',
                  minHeight: photoAspectRatio === '9:16' ? '540px' : photoAspectRatio === '4:5' ? '460px' : '400px',
                  height: 'auto',
                  padding: photoFontSize > 26 ? '20px 24px' : '28px 32px'
                }}
                className="w-full max-w-sm rounded-2xl flex flex-col justify-between shadow-2xl relative overflow-hidden transition-all duration-300"
              >
                {/* Center Watermark Logo */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
                  <img 
                    src="/logo.png" 
                    alt="Watermark" 
                    style={{ width: '60%', height: '60%', objectFit: 'cover', borderRadius: '24px', opacity: 0.15 }}
                    crossOrigin="anonymous"
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', fontSize: '12px', position: 'relative', zIndex: 1, width: '100%' }}>
                  <span className="whitespace-nowrap" style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '9999px', backdropFilter: 'blur(4px)' }}>
                    {activeQuoteForPhoto.category}
                  </span>
                  <QuoteIcon style={{ width: '32px', height: '32px', opacity: 0.4, fill: '#ffffff' }} />
                </div>

                <div style={{ margin: 'auto 0', padding: '16px 0', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                  <p 
                    style={{ fontSize: `${photoFontSize}px`, lineHeight: 1.8, fontWeight: 500, textShadow: '0 2px 4px rgba(0,0,0,0.3)', color: '#ffffff', wordBreak: 'break-word' }}
                  >
                    "{activeQuoteForPhoto.quote}"
                  </p>
                  <p style={{ marginTop: '16px', fontSize: '14px', color: '#fde047', fontWeight: 600, letterSpacing: '0.05em' }}>
                    — {activeQuoteForPhoto.author}
                  </p>
                </div>

                <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.8)', position: 'relative', zIndex: 1 }}>
                  <span className="whitespace-nowrap">{customHandle ? customHandle : 'سادہ باتیں ایپ'}</span>
                  <span className="whitespace-nowrap" style={{ letterSpacing: '0.1em' }}>Sada Batain</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDownloadImage}
                disabled={isGenerating}
                className="py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>فوٹو ڈاؤن لوڈ کریں</span>
              </button>

              <button
                onClick={handleWebShare}
                disabled={isGenerating}
                className="py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                <span>شیئر کریں</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= PRIVACY POLICY MODAL ================= */}
      {isPrivacyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-3">پرائیویسی پالیسی</h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-5">
              آپ کی رازداری ہمارے لیے انتہائی اہم ہے۔ "سادہ باتیں" ایپ آپ کا کوئی بھی ذاتی ڈیٹا یا معلومات سرور پر ذخیرہ نہیں کرتی۔ آپ کے پسندیدہ اقوال صرف آپ کے براؤزر کے لوکل اسٹوریج (localStorage) میں محفوظ ہوتے ہیں۔
            </p>
            <button
              onClick={() => setIsPrivacyModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs shadow-md"
            >
              بند کریں
            </button>
          </div>
        </div>
      )}

      {/* ================= FEEDBACK MODAL ================= */}
      {isFeedbackModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-3">رائے دیں / تجاویز</h3>
            <textarea
              rows={4}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="اپنی رائے یا تجاویز یہاں لکھیں..."
              className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs mb-4 focus:outline-none focus:ring-2 focus:ring-teal-500"
            ></textarea>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (!feedbackText.trim()) return;
                  showToast('آپ کی رائے کا شکریہ! 🌸');
                  setFeedbackText('');
                  setIsFeedbackModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs shadow-md"
              >
                ارسال کریں
              </button>
              <button
                onClick={() => setIsFeedbackModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
              >
                منسوخ
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
