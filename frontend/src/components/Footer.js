import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Footer = () => {
  const [whatsapp, setWhatsapp] = useState('+90 555 123 4567');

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
  }, []);

  const whatsappLink = `https://wa.me/${whatsapp.replace(/\D/g, '')}`;

  return (
    <footer className="border-t border-white/10 bg-black/20 backdrop-blur-lg mt-16" data-testid="footer">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-sm">
            © 2025 OneXifly. Tüm hakları saklıdır.
          </p>
          
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-full transition-all duration-300 shadow-lg hover:shadow-green-500/25"
            data-testid="footer-whatsapp-link"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">Destek Hattı</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;