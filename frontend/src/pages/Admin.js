import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Check, X, LogOut, Settings as SettingsIcon, Star, Image as ImageIcon, MessageSquare, Link as LinkIcon } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Admin = () => {
  const [profiles, setProfiles] = useState([]);
  const [settings, setSettings] = useState({ whatsapp_support: '' });
  const [activeTab, setActiveTab] = useState('profiles');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', cover_image: '', bio: '', location: '', tags: '', verified: false });
  const [contactLinkForm, setContactLinkForm] = useState({ title: '', url: '' });
  const [galleryForm, setGalleryForm] = useState({ url: '' });
  const [commentForm, setCommentForm] = useState({ name: '', rating: 5, text: '' });
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const getToken = () => localStorage.getItem('admin_token');
  const getAuthHeader = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

  useEffect(() => {
    if (!getToken()) {
      navigate('/admin/login');
      return;
    }
    fetchProfiles();
    fetchSettings();
  }, []);

  const fetchProfiles = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader());
      setProfiles(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/admin/login');
      }
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/settings`);
      setSettings(res.data);
    } catch (err) {
      console.error('Settings fetch error:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    navigate('/admin/login');
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    try {
      const tags = profileForm.tags.split(',').map(t => t.trim()).filter(Boolean);
      await axios.post(`${BACKEND_URL}/api/admin/profiles`, {
        ...profileForm,
        tags
      }, getAuthHeader());
      toast.success('Profil oluşturuldu');
      setShowProfileModal(false);
      setProfileForm({ name: '', cover_image: '', bio: '', location: '', tags: '', verified: false });
      fetchProfiles();
    } catch (err) {
      toast.error('Profil oluşturulamadı');
    }
  };

  const handleFileUpload = async (file, type) => {
    if (!file) return;
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await axios.post(`${BACKEND_URL}/api/admin/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${getToken()}`
        }
      });
      
      const imageUrl = `${BACKEND_URL}${res.data.url}`;
      
      if (type === 'cover') {
        setProfileForm({ ...profileForm, cover_image: imageUrl });
      } else if (type === 'gallery' && selectedProfile) {
        await handleAddGallery(imageUrl);
      }
      
      toast.success('Görsel yüklendi');
    } catch (err) {
      toast.error('Görsel yüklenemedi');
    } finally {
      setUploading(false);
    }
  };

  const handleAddGallery = async (imageUrl) => {
    if (!selectedProfile) return;
    try {
      await axios.post(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/gallery`, {
        url: imageUrl || galleryForm.url,
        active: true,
        order: selectedProfile.gallery?.length || 0
      }, getAuthHeader());
      toast.success('Fotoğraf eklendi');
      setGalleryForm({ url: '' });
      fetchProfiles();
      const updated = profiles.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Fotoğraf eklenemedi');
    }
  };

  const handleUpdateProfile = async (profileId, updates) => {
    try {
      // Get current profile to preserve unchanged fields
      const currentProfile = profiles.find(p => p.id === profileId);
      
      // Only send updates, preserve existing data
      const updateData = {
        ...updates
      };
      
      await axios.put(`${BACKEND_URL}/api/admin/profiles/${profileId}`, updateData, getAuthHeader());
      toast.success('Profil güncellendi');
      fetchProfiles();
      if (selectedProfile?.id === profileId) {
        const updated = profiles.find(p => p.id === profileId);
        setSelectedProfile({ ...currentProfile, ...updates });
      }
    } catch (err) {
      toast.error('Güncelleme başarısız');
    }
  };

  const handleAddContactLink = async (e) => {
    e.preventDefault();
    if (!selectedProfile) return;
    try {
      await axios.post(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/contact-links`, contactLinkForm, getAuthHeader());
      toast.success('İletişim linki eklendi');
      setContactLinkForm({ title: '', url: '' });
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Link eklenemedi');
    }
  };

  const handleDeleteContactLink = async (index) => {
    if (!selectedProfile) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/contact-links/${index}`, getAuthHeader());
      toast.success('İletişim linki silindi');
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Link silinemedi');
    }
  };

  const handleAddGalleryOld = async (e) => {
    e.preventDefault();
    if (!selectedProfile) return;
    try {
      await axios.post(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/gallery`, {
        url: galleryForm.url,
        active: true,
        order: selectedProfile.gallery?.length || 0
      }, getAuthHeader());
      toast.success('Fotoğraf eklendi');
      setGalleryForm({ url: '' });
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Fotoğraf eklenemedi');
    }
  };

  const handleDeleteGallery = async (index) => {
    if (!selectedProfile) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/gallery/${index}`, getAuthHeader());
      toast.success('Fotoğraf silindi');
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Fotoğraf silinemedi');
    }
  };

  const maskName = (name) => {
    const parts = name.trim().split(' ');
    return parts.map(part => {
      if (part.length <= 2) return part[0] + '*';
      return part.slice(0, 2).toUpperCase() + '*'.repeat(part.length - 2);
    }).join(' ');
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!selectedProfile) return;
    try {
      const masked = maskName(commentForm.name);
      await axios.post(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/comments`, {
        masked_name: masked,
        rating: commentForm.rating,
        text: commentForm.text,
        created_at: new Date().toISOString()
      }, getAuthHeader());
      toast.success('Yorum eklendi');
      setCommentForm({ name: '', rating: 5, text: '' });
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Yorum eklenemedi');
    }
  };

  const handleDeleteComment = async (index) => {
    if (!selectedProfile) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/profiles/${selectedProfile.id}/comments/${index}`, getAuthHeader());
      toast.success('Yorum silindi');
      await fetchProfiles();
      const updated = (await axios.get(`${BACKEND_URL}/api/admin/profiles`, getAuthHeader())).data.find(p => p.id === selectedProfile.id);
      setSelectedProfile(updated);
    } catch (err) {
      toast.error('Yorum silinemedi');
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${BACKEND_URL}/api/admin/settings`, settings, getAuthHeader());
      toast.success('Ayarlar kaydedildi');
    } catch (err) {
      toast.error('Ayarlar kaydedilemedi');
    }
  };

  return (
    <div className="min-h-screen" data-testid="admin-dashboard">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Admin Panel</h1>
              <p className="text-sm text-slate-400">OneXifly Yönetim Paneli</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
              data-testid="admin-logout-button"
            >
              <LogOut className="w-4 h-4" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-white/10 bg-black/10">
        <div className="container mx-auto px-4">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('profiles')}
              className={`px-4 py-3 font-medium transition-all ${activeTab === 'profiles' ? 'border-b-2 border-primary text-white' : 'text-slate-400 hover:text-white'}`}
              data-testid="tab-profiles"
            >
              Profiller
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-3 font-medium transition-all ${activeTab === 'settings' ? 'border-b-2 border-primary text-white' : 'text-slate-400 hover:text-white'}`}
              data-testid="tab-settings"
            >
              Ayarlar
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Profiles Tab */}
        {activeTab === 'profiles' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Profil Yönetimi</h2>
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-500 hover:from-violet-500 hover:to-blue-400 rounded-full transition-all"
                data-testid="add-profile-button"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Profil</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Profile List */}
              <div className="glass-card p-6">
                <h3 className="text-xl font-semibold mb-4">Profil Listesi</h3>
                <div className="space-y-2">
                  {profiles.map((profile) => (
                    <div
                      key={profile.id}
                      onClick={() => setSelectedProfile(profile)}
                      className={`p-4 rounded-lg cursor-pointer transition-all ${
                        selectedProfile?.id === profile.id
                          ? 'bg-primary/20 border border-primary/50'
                          : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }`}
                      data-testid={`profile-item-${profile.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={profile.cover_image} alt={profile.name} className="w-12 h-12 rounded-full object-cover" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{profile.name}</span>
                              {profile.verified && <Check className="w-4 h-4 text-blue-400" />}
                            </div>
                            <span className="text-sm text-slate-400">{profile.slug}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateProfile(profile.id, { active: !profile.active });
                            }}
                            className={`p-2 rounded-lg ${profile.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                          >
                            {profile.active ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Profile Details */}
              {selectedProfile && (
                <div className="glass-card p-6">
                  <h3 className="text-xl font-semibold mb-4">Profil Detayları</h3>
                  
                  <div className="space-y-6">
                    {/* Basic Info */}
                    <div>
                      <label className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedProfile.verified}
                          onChange={(e) => handleUpdateProfile(selectedProfile.id, { verified: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm font-medium">Kimlik Onaylı</span>
                      </label>
                    </div>

                    {/* Contact Links */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <LinkIcon className="w-4 h-4" />
                        <h4 className="font-medium">İletişim Linkleri</h4>
                      </div>
                      <div className="space-y-2 mb-3">
                        {selectedProfile.contact_links?.map((link, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                            <span className="text-sm">{link.title}</span>
                            <button
                              onClick={() => handleDeleteContactLink(idx)}
                              className="p-1 hover:bg-red-500/20 rounded"
                            >
                              <Trash2 className="w-3 h-3 text-red-400" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleAddContactLink} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Başlık"
                          value={contactLinkForm.title}
                          onChange={(e) => setContactLinkForm({ ...contactLinkForm, title: e.target.value })}
                          className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                          required
                        />
                        <input
                          type="url"
                          placeholder="URL"
                          value={contactLinkForm.url}
                          onChange={(e) => setContactLinkForm({ ...contactLinkForm, url: e.target.value })}
                          className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                          required
                        />
                        <button type="submit" className="px-3 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg">
                          <Plus className="w-4 h-4" />
                        </button>
                      </form>
                    </div>

                    {/* Gallery */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <ImageIcon className="w-4 h-4" />
                        <h4 className="font-medium">Galeri</h4>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {selectedProfile.gallery?.map((img, idx) => (
                          <div key={idx} className="relative aspect-square group">
                            <img src={img.url} alt="Gallery" className="w-full h-full object-cover rounded-lg" />
                            <button
                              onClick={() => handleDeleteGallery(idx)}
                              className="absolute top-1 right-1 p-1 bg-red-500/80 hover:bg-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <label className="flex items-center justify-center px-3 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e.target.files[0], 'gallery')}
                            className="hidden"
                            disabled={uploading}
                          />
                          <span className="text-sm">{uploading ? 'Yükleniyor...' : 'Dosya Seç'}</span>
                        </label>
                      </div>
                    </div>

                    {/* Comments */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <MessageSquare className="w-4 h-4" />
                        <h4 className="font-medium">Yorumlar</h4>
                      </div>
                      <div className="space-y-2 mb-3">
                        {selectedProfile.comments?.map((comment, idx) => (
                          <div key={idx} className="p-3 bg-white/5 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{comment.masked_name}</span>
                              <button
                                onClick={() => handleDeleteComment(idx)}
                                className="p-1 hover:bg-red-500/20 rounded"
                              >
                                <Trash2 className="w-3 h-3 text-red-400" />
                              </button>
                            </div>
                            <div className="flex items-center gap-1 mb-1">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < comment.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'}`} />
                              ))}
                            </div>
                            <p className="text-sm text-slate-300">{comment.text}</p>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleAddComment} className="space-y-2">
                        <input
                          type="text"
                          placeholder="Ad Soyad"
                          value={commentForm.name}
                          onChange={(e) => setCommentForm({ ...commentForm, name: e.target.value })}
                          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                          required
                        />
                        <select
                          value={commentForm.rating}
                          onChange={(e) => setCommentForm({ ...commentForm, rating: parseInt(e.target.value) })}
                          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                        >
                          {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Yıldız</option>)}
                        </select>
                        <textarea
                          placeholder="Yorum"
                          value={commentForm.text}
                          onChange={(e) => setCommentForm({ ...commentForm, text: e.target.value })}
                          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
                          rows={3}
                          required
                        />
                        <button type="submit" className="w-full px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg text-sm">
                          Yorum Ekle
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold mb-6">Ayarlar</h2>
            <div className="glass-card p-6">
              <form onSubmit={handleUpdateSettings} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">WhatsApp Destek Hattı</label>
                  <input
                    type="text"
                    value={settings.whatsapp_support}
                    onChange={(e) => setSettings({ ...settings, whatsapp_support: e.target.value })}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="+90 555 123 4567"
                    data-testid="settings-whatsapp-input"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-violet-600 to-blue-500 hover:from-violet-500 hover:to-blue-400 rounded-full transition-all"
                  data-testid="settings-save-button"
                >
                  Kaydet
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Create Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowProfileModal(false)}>
          <div className="glass-card p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} data-testid="create-profile-modal">
            <h3 className="text-2xl font-semibold mb-4">Yeni Profil Oluştur</h3>
            <form onSubmit={handleCreateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Ad Soyad *</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Kapak Görseli *</label>
                {profileForm.cover_image && (
                  <div className="mb-2">
                    <img src={profileForm.cover_image} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                  </div>
                )}
                <label className="flex items-center justify-center px-4 py-3 bg-primary/20 hover:bg-primary/30 rounded-lg cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], 'cover')}
                    className="hidden"
                    disabled={uploading}
                  />
                  <span>{uploading ? 'Yükleniyor...' : profileForm.cover_image ? 'Başka Görsel Seç' : 'Görsel Seç'}</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Biyografi *</label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg"
                  rows={4}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Konum *</label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Etiketler (virgülle ayırın)</label>
                <input
                  type="text"
                  value={profileForm.tags}
                  onChange={(e) => setProfileForm({ ...profileForm, tags: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg"
                  placeholder="Model, Influencer, Lifestyle"
                />
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={profileForm.verified}
                    onChange={(e) => setProfileForm({ ...profileForm, verified: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Kimlik Onaylı</span>
                </label>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-violet-600 to-blue-500 hover:from-violet-500 hover:to-blue-400 rounded-full"
                  data-testid="create-profile-submit"
                >
                  Oluştur
                </button>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;