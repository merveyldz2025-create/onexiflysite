import React, { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FloatingWhatsApp = () => {
  const [whatsapp, setWhatsapp] = useState('+90 555 123 4567');
  const [isVisible, setIsVisible] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/settings`);
        setWhatsapp(res.data.whatsapp_support);
      } catch (err) {
        console.error('Settings fetch error:', err);
      }
    };
    fetchSettings();

    const timer = setTimeout(() => {
      setIsVisible(true);
      setTimeout(() => setShowTooltip(false), 5000);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const whatsappLink = `https://wa.me/${whatsapp.replace(/\D/g, '')}`;

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fadeIn">
      {showTooltip && (
        <div className="absolute bottom-full right-0 mb-2 px-4 py-2 bg-white text-slate-900 rounded-lg shadow-xl text-sm font-medium whitespace-nowrap animate-bounce">
          Size nasıl yardımcı olabiliriz?
          <button
            onClick={() => setShowTooltip(false)}
            className="ml-2 text-slate-500 hover:text-slate-700"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white rounded-full shadow-2xl hover:shadow-green-500/50 transition-all duration-300 hover:scale-110 group"
        data-testid="floating-whatsapp"
      >
        <MessageCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
      </a>
    </div>
  );
};

export default FloatingWhatsApp;