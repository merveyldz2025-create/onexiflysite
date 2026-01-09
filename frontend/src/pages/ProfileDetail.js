import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, MapPin, Star, X, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ProfileDetail = () => {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [showComplaint, setShowComplaint] = useState(false);
  const [commentForm, setCommentForm] = useState({ name: '', comment: '', rating: 0 });
  const [complaintForm, setComplaintForm] = useState({ name: '', email: '', reason: '', description: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/profiles/${slug}`);
        setProfile(res.data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        toast.error('Profil bulunamadı');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [slug]);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentForm.name || !commentForm.comment || commentForm.rating === 0) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }
    toast.success('Yorumunuz alındı, en kısa sürede yayınlanacaktır.');
    setCommentForm({ name: '', comment: '', rating: 0 });
  };

  const handleComplaintSubmit = (e) => {
    e.preventDefault();
    if (!complaintForm.name || !complaintForm.email || !complaintForm.reason || !complaintForm.description) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }
    toast.success('Şikayetiniz alındı.');
    setComplaintForm({ name: '', email: '', reason: '', description: '' });
    setShowComplaint(false);
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && lightboxImage) {
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [lightboxImage]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12" data-testid="profile-loading">
        <div className="text-center text-slate-400">Yükleniyor...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center text-slate-400">Profil bulunamadı</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl" data-testid="profile-detail-page">
      {/* Profile Card */}
      <div className="glass-card p-6 mb-8 animate-fadeIn relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400\"></div>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative mx-auto md:mx-0">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 opacity-20 blur-2xl animate-pulse\"></div>
            <img
              src={profile.cover_image}
              alt={profile.name}
              className="relative w-32 h-32 rounded-full object-cover border-4 border-white/10 shadow-2xl hover:scale-105 transition-transform duration-300"
              data-testid="profile-avatar"
            />
          </div>
          
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold gradient-text" data-testid="profile-name">{profile.name}</h1>
              {profile.verified && (
                <div className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-full border border-blue-400/30 backdrop-blur-sm w-fit animate-scaleIn" data-testid="verified-badge">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 fill-blue-400" />
                  <span className="text-sm font-medium text-blue-400">Kimlik Onaylı</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2 text-slate-400 mb-4">
              <MapPin className="w-4 h-4" />
              <span>{profile.location}</span>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border border-primary/20 backdrop-blur-sm hover:scale-105 transition-transform cursor-default"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  {tag}
                </span>
              ))}
            </div>
            
            <div className="relative">
              <p className="text-slate-300 leading-relaxed" data-testid="profile-bio">{profile.bio}</p>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-violet-500/5 to-transparent pointer-events-none\"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Links */}
      {profile.contact_links && profile.contact_links.length > 0 && (
        <div className="glass-card p-6 mb-8 animate-fadeInUp" data-testid="contact-section" style={{ animationDelay: '200ms' }}>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">İletişim</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.contact_links.map((link, idx) => {
              const isWhatsApp = link.title.toLowerCase().includes('whatsapp');
              const isTelegram = link.title.toLowerCase().includes('telegram');
              const isFacebook = link.title.toLowerCase().includes('facebook');
              const isInstagram = link.title.toLowerCase().includes('instagram');
              
              let bgGradient = 'from-violet-600 to-blue-500';
              let hoverGradient = 'hover:from-violet-500 hover:to-blue-400';
              let icon = null;
              
              if (isWhatsApp) {
                bgGradient = 'from-green-600 to-green-500';
                hoverGradient = 'hover:from-green-500 hover:to-green-400';
              } else if (isTelegram) {
                bgGradient = 'from-blue-500 to-cyan-400';
                hoverGradient = 'hover:from-blue-400 hover:to-cyan-300';
              } else if (isFacebook) {
                bgGradient = 'from-blue-600 to-blue-700';
                hoverGradient = 'hover:from-blue-500 hover:to-blue-600';
              } else if (isInstagram) {
                bgGradient = 'from-pink-600 via-purple-600 to-orange-500';
                hoverGradient = 'hover:from-pink-500 hover:via-purple-500 hover:to-orange-400';
              }
              
              return (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`contact-button glass-card p-4 ${hoverGradient} bg-gradient-to-r ${bgGradient} transition-all duration-300 text-center group hover:scale-105 hover:shadow-xl`}
                  data-testid={`contact-link-${idx}`}
                >
                  <span className="font-medium text-white">{link.title}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Gallery */}
      {profile.gallery && profile.gallery.filter(img => img.active).length > 0 && (
        <div className="glass-card p-6 mb-8" data-testid="gallery-section">
          <h2 className="text-2xl font-semibold mb-4">Fotoğraflar</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {profile.gallery.filter(img => img.active).map((img, idx) => (
              <button
                key={idx}
                className="aspect-square overflow-hidden rounded-lg cursor-pointer hover:opacity-80 transition-opacity border-2 border-transparent hover:border-primary/50"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxImage(img.url);
                }}
                data-testid={`gallery-image-${idx}`}
              >
                <img
                  src={img.url}
                  alt={`Gallery ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{ maxHeight: '120px' }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Paid Media */}
      <div className="glass-card p-6 mb-8" data-testid="paid-media-section">
        <h2 className="text-2xl font-semibold mb-4">Ücretli Medyalar</h2>
        <p className="text-slate-300">
          Bu Medyalara Erişim Sağlamak İçin Profil Sahibiyle İletişime Geçmeniz Gerekmektedir.
        </p>
      </div>

      {/* Comments */}
      <div className="glass-card p-6 mb-8" data-testid="comments-section">
        <h2 className="text-2xl font-semibold mb-6">Yorumlar</h2>
        
        {profile.comments && profile.comments.length > 0 ? (
          <div className="space-y-4 mb-8">
            {profile.comments.map((comment, idx) => (
              <div key={idx} className="glass p-4 rounded-lg" data-testid={`comment-${idx}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{comment.masked_name}</span>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < comment.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-300">{comment.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-400 mb-8">Henüz yorum yapılmamış.</p>
        )}

        {/* Comment Form */}
        <form onSubmit={handleCommentSubmit} className="space-y-4" data-testid="comment-form">
          <h3 className="text-xl font-semibold">Yorum Yap</h3>
          
          <div>
            <label className="block text-sm font-medium mb-2">Ad Soyad *</label>
            <input
              type="text"
              value={commentForm.name}
              onChange={(e) => setCommentForm({ ...commentForm, name: e.target.value })}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              data-testid="comment-name-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Yorum *</label>
            <textarea
              value={commentForm.comment}
              onChange={(e) => setCommentForm({ ...commentForm, comment: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              data-testid="comment-text-input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Puan Seç *</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setCommentForm({ ...commentForm, rating })}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-primary/50 transition-all"
                  data-testid={`rating-button-${rating}`}
                >
                  <Star className={`w-5 h-5 ${commentForm.rating >= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'}`} />
                  <span>{rating}</span>
                </button>
              ))}
            </div>
          </div>
          
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-violet-600 to-blue-500 hover:from-violet-500 hover:to-blue-400 text-white font-medium rounded-full transition-all duration-300 shadow-lg hover:shadow-violet-500/25"
            data-testid="comment-submit-button"
          >
            Gönder
          </button>
        </form>
      </div>

      {/* Complaint Section */}
      <div className="glass-card p-6" data-testid="complaint-section">
        <button
          onClick={() => setShowComplaint(!showComplaint)}
          className="flex items-center justify-between w-full text-left"
          data-testid="complaint-toggle-button"
        >
          <h2 className="text-2xl font-semibold">Şikayet Et</h2>
          {showComplaint ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
        </button>
        
        {showComplaint && (
          <form onSubmit={handleComplaintSubmit} className="mt-6 space-y-4" data-testid="complaint-form">
            <div>
              <label className="block text-sm font-medium mb-2">Ad Soyad *</label>
              <input
                type="text"
                value={complaintForm.name}
                onChange={(e) => setComplaintForm({ ...complaintForm, name: e.target.value })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                data-testid="complaint-name-input"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">E-posta *</label>
              <input
                type="email"
                value={complaintForm.email}
                onChange={(e) => setComplaintForm({ ...complaintForm, email: e.target.value })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                data-testid="complaint-email-input"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Şikayet Nedeni *</label>
              <select
                value={complaintForm.reason}
                onChange={(e) => setComplaintForm({ ...complaintForm, reason: e.target.value })}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                data-testid="complaint-reason-select"
              >
                <option value="">Seçiniz</option>
                <option value="fake">Sahte Profil</option>
                <option value="inappropriate">Uygunsuz İçerik</option>
                <option value="scam">Dolandırıcılık</option>
                <option value="other">Diğer</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Açıklama *</label>
              <textarea
                value={complaintForm.description}
                onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                data-testid="complaint-description-input"
              />
            </div>
            
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-blue-500 hover:from-violet-500 hover:to-blue-400 text-white font-medium rounded-full transition-all duration-300 shadow-lg hover:shadow-violet-500/25"
              data-testid="complaint-submit-button"
            >
              Gönder
            </button>
          </form>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          data-testid="lightbox-overlay"
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-all"
            data-testid="lightbox-close-button"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Gallery"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
            data-testid="lightbox-image"
          />
        </div>
      )}
    </div>
  );
};

export default ProfileDetail;