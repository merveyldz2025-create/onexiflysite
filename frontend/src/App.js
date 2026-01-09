import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Home from './pages/Home';
import ProfileDetail from './pages/ProfileDetail';
import About from './pages/About';
import AdminLogin from './pages/AdminLogin';
import Admin from './pages/Admin';
import '@/App.css';

function App() {
  return (
    <div className="App min-h-screen flex flex-col">
      <BrowserRouter>
        <Routes>
          {/* Public routes with header and footer */}
          <Route path="/" element={<><Header /><Home /><Footer /><FloatingWhatsApp /></>} />
          <Route path="/profiller" element={<><Header /><Home /><Footer /><FloatingWhatsApp /></>} />
          <Route path="/profil/:slug" element={<><Header /><ProfileDetail /><Footer /><FloatingWhatsApp /></>} />
          <Route path="/hakkimizda" element={<><Header /><About /><Footer /><FloatingWhatsApp /></>} />
          
          {/* Admin routes without header and footer */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;