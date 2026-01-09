import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, MapPin, Search } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Home = () => {
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/profiles`);
        setProfiles(res.data);
        setFilteredProfiles(res.data);
      } catch (err) {
        console.error('Error fetching profiles:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  useEffect(() => {
    const filtered = profiles.filter(profile => 
      profile.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProfiles(filtered);
  }, [searchTerm, profiles]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12" data-testid="home-loading">
        <div className="text-center text-slate-400">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12" data-testid="home-page">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          Profilleri Keşfedin
        </h1>
        <p className="text-slate-400 text-lg mb-6">Güvenilir ve doğrulanmış profiller</p>
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="İsim ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-full focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-white placeholder-slate-400"
              data-testid="search-input"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProfiles.map((profile) => (
          <Link
            key={profile.id}
            to={`/profil/${profile.slug}`}
            className="group block"
            data-testid={`profile-card-${profile.slug}`}
          >
            <div className="glass-card overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:-translate-y-1">
              <div className="aspect-[3/4] relative overflow-hidden">
                <img
                  src={profile.cover_image}
                  alt={profile.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {profile.verified && (
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    <span className="text-xs text-white font-medium">Kimlik Onaylı</span>
                  </div>
                )}
              </div>
              
              <div className="p-4">
                <h3 className="text-xl font-semibold mb-2 flex items-center gap-2" data-testid={`profile-name-${profile.slug}`}>
                  {profile.name}
                </h3>
                
                <div className="flex items-center gap-1 text-slate-400 text-sm mb-3">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.location}</span>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {profile.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;