import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, MapPin, Search } from 'lucide-react';
import SkeletonCard from '../components/SkeletonCard';
import useScrollAnimation from '../hooks/use-scroll-animation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Home = () => {
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  useScrollAnimation();

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/profiles`);
        setProfiles(res.data);
        setFilteredProfiles(res.data);
      } catch (err) {
        console.error('Error fetching profiles:', err);
      } finally {
        setTimeout(() => setLoading(false), 800);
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
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
            Profilleri Keşfedin
          </h1>
          <p className="text-slate-400 text-lg mb-6">Güvenilir ve doğrulanmış profiller</p>
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <div className="w-full h-12 pl-12 pr-4 bg-white/5 border border-white/10 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {[...Array(10)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12" data-testid="home-page">
      <div className="text-center mb-12 animate-fadeIn">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          Profilleri Keşfedin
        </h1>
        <p className="text-slate-400 text-lg mb-6">Güvenilir ve doğrulanmış profiller</p>
        
        <div className="max-w-md mx-auto">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="İsim ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-full focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-white placeholder-slate-400 hover:bg-white/10"
              data-testid="search-input"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
        {filteredProfiles.map((profile, index) => (
          <Link
            key={profile.id}
            to={`/profil/${profile.slug}`}
            className="group block"
            data-testid={`profile-card-${profile.slug}`}
            data-scroll-animate
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="glass-card overflow-hidden hover:border-primary/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:-translate-y-2 relative before:absolute before:inset-0 before:bg-gradient-to-br before:from-violet-500/0 before:to-blue-500/0 hover:before:from-violet-500/10 hover:before:to-blue-500/10 before:transition-all before:duration-500">
              <div className="p-4 pb-3">
                <div className="relative w-full aspect-square mb-3">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"></div>
                  <img
                    src={profile.cover_image}
                    alt={profile.name}
                    loading="lazy"
                    className="relative w-full h-full object-cover rounded-full border-2 border-white/10 group-hover:border-primary/50 group-hover:scale-105 transition-all duration-500 shadow-xl"
                  />
                  {profile.verified && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full px-2 py-1 flex items-center gap-1 border border-white/20 shadow-lg animate-fadeIn whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4 text-white" style={{ fill: 'white' }} />
                      <span className="text-[10px] font-semibold text-white">Kimlik Onaylı</span>
                    </div>
                  )}
                </div>
                
                <h3 className="text-base font-semibold mb-1 text-center group-hover:text-primary transition-colors duration-300 truncate" data-testid={`profile-name-${profile.slug}`}>
                  {profile.name}
                </h3>
                
                <div className="flex items-center justify-center gap-1 text-slate-400 text-xs mb-2">
                  <MapPin className="w-3 h-3" />
                  <span className="truncate">{profile.location}</span>
                </div>
                
                <div className="flex flex-wrap gap-1 justify-center">
                  {profile.tags.slice(0, 2).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border border-primary/20 backdrop-blur-sm"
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