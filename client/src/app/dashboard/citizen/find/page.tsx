'use client';

import { useState, useEffect } from 'react';
import {
  Search, MapPin, Star, Shield, Scale, MessageSquare,
  Loader2, RefreshCw, User, Phone, Briefcase,
  ChevronDown, X, Info, Navigation, LocateFixed,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api, { ratingService } from '@/services/api';
import LawyerMatchScore from '@/components/LawyerMatchScore';

const T = '#0F766E';

interface Lawyer {
  user_id: string;
  full_name: string;
  specialization: string;
  experience_years: number;
  service_city: string;
  service_district: string;
  service_province: string;
  verification_status: string;
  rating?: number;
  cases_handled?: number;
  bio?: string;
  bar_license_no?: string;
  phone?: string;
  email?: string;
  is_demo?: boolean;
}

const SPECIALIZATIONS = [
  'Criminal Law', 'Civil Law', 'Family Law', 'Corporate Law',
  'Labor Law', 'Property Law', 'Cyber Law', 'Consumer Rights',
];

const PROVINCES = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'ICT', 'AJK', 'GB'];

const specColors: Record<string, { bg: string; color: string }> = {
  'Criminal Law':    { bg: '#FFF1F2', color: '#BE123C' },
  'Family Law':      { bg: '#F5F3FF', color: '#7C3AED' },
  'Civil Law':       { bg: '#EFF6FF', color: '#1D4ED8' },
  'Corporate Law':   { bg: '#F0FDF4', color: '#166534' },
  'Labor Law':       { bg: '#FFF7ED', color: '#9A3412' },
  'Property Law':    { bg: '#FEFCE8', color: '#854D0E' },
  'Cyber Law':       { bg: '#F0F9FF', color: '#0369A1' },
  'Consumer Rights': { bg: '#FDF4FF', color: '#7E22CE' },
};

function getSpecStyle(spec: string) {
  return specColors[spec] || { bg: '#F3F4F6', color: '#374151' };
}

function getInitials(name: string) {
  return (name || 'LA').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          fill={i <= Math.round(rating) ? '#FBBF24' : 'none'}
          color={i <= Math.round(rating) ? '#FBBF24' : '#D1D5DB'}
        />
      ))}
      <span style={{ fontSize: '12px', fontWeight: '700', color: '#374151', marginLeft: '3px' }}>
        {parseFloat(rating as any).toFixed(1)}
      </span>
    </div>
  );
}

export default function FindLawyers() {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [searchProvince, setSearchProvince] = useState('');
  const [searchSpec, setSearchSpec] = useState('');
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Near to me state
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<{ city: string; province: string } | null>(null);
  const [nearMeActive, setNearMeActive] = useState(false);

  // Rating modal state
  const [ratingLawyer, setRatingLawyer] = useState<Lawyer | null>(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingReview, setRatingReview] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const fetchLawyers = async (params?: {
    name?: string; city?: string; province?: string; specialization?: string;
  }) => {
    try {
      setIsLoading(true);
      setError(null);
      const query: Record<string, string> = {};
      if (params?.name) query.name = params.name;
      if (params?.city) query.city = params.city;
      if (params?.province) query.province = params.province;
      if (params?.specialization) query.specialization = params.specialization;

      const res = await api.get<{ lawyers: Lawyer[]; is_demo?: boolean }>('/lawyers', { params: query });
      setLawyers(res.data.lawyers || []);
      setIsDemo(res.data.is_demo || false);
    } catch {
      setError('Failed to load lawyers. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLawyers(); }, []);

  // ── Near to Me ────────────────────────────────────────────────────────────
  const handleNearMe = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    toast('📍 Getting your location...', { duration: 2000 });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode using free API
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr = data.address || {};

          // Extract city and province from response
          const city = addr.city || addr.town || addr.village || addr.county || '';
          const province = addr.state || addr.region || '';

          // Map Pakistan province names
          const provinceMap: Record<string, string> = {
            'Punjab': 'Punjab',
            'Sindh': 'Sindh',
            'Khyber Pakhtunkhwa': 'KPK',
            'Balochistan': 'Balochistan',
            'Islamabad Capital Territory': 'ICT',
            'Gilgit-Baltistan': 'GB',
            'Azad Kashmir': 'AJK',
          };
          const mappedProvince = provinceMap[province] || province;

          setUserLocation({ city, province: mappedProvince });
          setSearchCity(city);
          setSearchProvince(mappedProvince);
          setNearMeActive(true);

          toast.success(`📍 Found: ${city}${mappedProvince ? `, ${mappedProvince}` : ''}`);

          // Fetch lawyers near this location
          fetchLawyers({ city, province: mappedProvince });
        } catch {
          toast.error('Could not determine your location. Please enter city manually.');
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error('Location access denied. Please allow location access in your browser.');
        } else {
          toast.error('Could not get your location. Please enter city manually.');
        }
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  };

  const clearNearMe = () => {
    setNearMeActive(false);
    setUserLocation(null);
    setSearchCity('');
    setSearchProvince('');
    fetchLawyers();
  };

  const handleSearch = () => {
    fetchLawyers({
      name: searchName || undefined,
      city: searchCity || undefined,
      province: searchProvince || undefined,
      specialization: searchSpec || undefined,
    });
  };

  const handleClear = () => {
    setSearchName('');
    setSearchCity('');
    setSearchProvince('');
    setSearchSpec('');
    fetchLawyers();
  };

  const hasFilters = searchName || searchCity || searchProvince || searchSpec;
  const activeFilterCount = [searchName, searchCity, searchProvince, searchSpec].filter(Boolean).length;

  const submitRating = async () => {
    if (!ratingLawyer || ratingValue === 0) {
      toast.error('Please select a star rating');
      return;
    }
    setIsSubmittingRating(true);
    try {
      await ratingService.rateLawyer(ratingLawyer.user_id, ratingValue, ratingReview);
      toast.success(`You rated Adv. ${ratingLawyer.full_name} ${ratingValue} stars!`);
      setRatingLawyer(null);
      setRatingValue(0);
      setRatingReview('');
      fetchLawyers();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to submit rating');
    } finally {
      setIsSubmittingRating(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Find Verified Lawyers</h1>
          <p className="page-subtitle">Search for legal practitioners based on expertise and location</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {isDemo && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '6px 12px', borderRadius: '99px',
              background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)',
            }}>
              <Info size={12} color="#CA8A04" />
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#CA8A04' }}>
                Showing sample data
              </span>
            </div>
          )}
          <span style={{ fontSize: '13px', color: '#6b7280' }}>
            {lawyers.length} lawyer{lawyers.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="crm-card" style={{ padding: '20px', marginBottom: '20px' }}>
        {/* Main search row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto auto auto', gap: '10px', alignItems: 'center' }}>
          {/* Name */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{ width: '100%', padding: '10px 10px 10px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box', color: '#111827' }}
            />
          </div>

          {/* City */}
          <div style={{ position: 'relative' }}>
            <MapPin size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: nearMeActive ? T : '#9ca3af' }} />
            <input
              type="text"
              placeholder="City (e.g. Lahore)..."
              value={searchCity}
              onChange={e => { setSearchCity(e.target.value); if (nearMeActive) setNearMeActive(false); }}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{ width: '100%', padding: '10px 10px 10px 36px', borderRadius: '8px', border: `1px solid ${nearMeActive ? T : '#e5e7eb'}`, fontSize: '13px', outline: 'none', boxSizing: 'border-box', color: '#111827', background: nearMeActive ? 'rgba(15,118,110,0.04)' : 'white' }}
            />
          </div>

          {/* Specialization */}
          <div style={{ position: 'relative' }}>
            <Scale size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
            <select
              value={searchSpec}
              onChange={e => setSearchSpec(e.target.value)}
              style={{ width: '100%', padding: '10px 10px 10px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white', color: '#111827', boxSizing: 'border-box', appearance: 'none' }}
            >
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Near to Me button */}
          <button
            onClick={nearMeActive ? clearNearMe : handleNearMe}
            disabled={isLocating}
            title={nearMeActive ? 'Clear location filter' : 'Find lawyers near your location'}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '10px 16px', borderRadius: '8px', border: 'none',
              background: nearMeActive
                ? `linear-gradient(135deg, ${T}, #0D9488)`
                : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              color: 'white', fontSize: '13px', fontWeight: '700',
              cursor: isLocating ? 'not-allowed' : 'pointer',
              boxShadow: nearMeActive
                ? `0 2px 8px rgba(15,118,110,0.35)`
                : '0 2px 8px rgba(99,102,241,0.35)',
              whiteSpace: 'nowrap', opacity: isLocating ? 0.8 : 1,
              transition: 'all 0.2s',
            }}
          >
            {isLocating
              ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />
              : nearMeActive
                ? <X size={14} />
                : <LocateFixed size={14} />
            }
            {isLocating ? 'Locating...' : nearMeActive ? 'Clear' : 'Near Me'}
          </button>

          {/* Search button */}
          <button
            onClick={handleSearch}
            disabled={isLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '10px 20px', borderRadius: '8px', border: 'none',
              background: `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
              color: 'white', fontSize: '13px', fontWeight: '700',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              boxShadow: `0 2px 8px rgba(15,118,110,0.3)`,
              whiteSpace: 'nowrap',
            }}
          >
            {isLoading ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Search size={14} />}
            Search
          </button>

          {/* More filters toggle */}
          <button
            onClick={() => setShowFilters(p => !p)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 14px', borderRadius: '8px',
              border: `1px solid ${showFilters ? T : '#e5e7eb'}`,
              background: showFilters ? 'rgba(15,118,110,0.06)' : 'white',
              color: showFilters ? T : '#6b7280',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer',
              whiteSpace: 'nowrap', position: 'relative',
            }}
          >
            <ChevronDown size={14} style={{ transform: showFilters ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            Filters
            {activeFilterCount > 0 && (
              <span style={{
                position: 'absolute', top: '-6px', right: '-6px',
                width: '16px', height: '16px', borderRadius: '50%',
                background: T, color: 'white', fontSize: '9px',
                fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <select
                value={searchProvince}
                onChange={e => setSearchProvince(e.target.value)}
                style={{ padding: '8px 32px 8px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white', color: '#111827', appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">All Provinces</option>
                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <ChevronDown size={12} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
            </div>

            {/* Quick spec pills */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {SPECIALIZATIONS.map(s => {
                const style = getSpecStyle(s);
                const active = searchSpec === s;
                return (
                  <button
                    key={s}
                    onClick={() => { setSearchSpec(active ? '' : s); }}
                    style={{
                      padding: '5px 12px', borderRadius: '99px', border: 'none',
                      background: active ? style.color : style.bg,
                      color: active ? 'white' : style.color,
                      fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            {hasFilters && (
              <button
                onClick={handleClear}
                style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#DC2626', fontSize: '12px', fontWeight: '600', cursor: 'pointer', marginLeft: 'auto' }}
              >
                <X size={12} />Clear All
              </button>
            )}
          </div>
        )}
      </div>

      {/* Near Me active banner */}
      {nearMeActive && userLocation && !isLoading && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px',
          background: 'rgba(15,118,110,0.06)', border: '1px solid rgba(15,118,110,0.2)',
        }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `linear-gradient(135deg, ${T}, #0D9488)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <LocateFixed size={15} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '13px', fontWeight: '700', color: T, margin: 0 }}>
              📍 Showing lawyers near {userLocation.city}{userLocation.province ? `, ${userLocation.province}` : ''}
            </p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              {lawyers.length} lawyer{lawyers.length !== 1 ? 's' : ''} found in your area
            </p>
          </div>
          <button
            onClick={clearNearMe}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '7px', border: `1px solid rgba(15,118,110,0.2)`, background: 'white', color: T, fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
          >
            <X size={12} />Clear
          </button>
        </div>
      )}

      {/* Demo notice */}
      {isDemo && !isLoading && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '12px 16px', borderRadius: '10px', marginBottom: '16px',
          background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)',
        }}>
          <Info size={15} color="#CA8A04" style={{ flexShrink: 0 }} />
          <p style={{ fontSize: '12px', color: '#92400E', margin: 0 }}>
            <strong>Sample data shown</strong> — No verified lawyers are registered in your region yet. These are example profiles to demonstrate the platform.
          </p>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '12px', color: '#6b7280' }}>
          <Loader2 size={28} color={T} style={{ animation: 'spin 0.7s linear infinite' }} />
          <span style={{ fontSize: '14px' }}>Finding verified lawyers...</span>
        </div>
      ) : error ? (
        <div style={{ padding: '60px', textAlign: 'center' }}>
          <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
          <button className="btn-secondary" onClick={() => fetchLawyers()}><RefreshCw size={13} />Retry</button>
        </div>
      ) : lawyers.length === 0 ? (
        <div style={{ padding: '80px 20px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <User size={28} color="#d1d5db" />
          </div>
          <p style={{ fontSize: '16px', fontWeight: '700', color: '#374151', margin: '0 0 8px' }}>No lawyers found</p>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 20px' }}>
            Try adjusting your search filters or clear them to see all lawyers
          </p>
          <button className="btn-secondary" onClick={handleClear}>
            <X size={13} />Clear Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }} className="dash-grid-2">
          {lawyers.map((lawyer) => {
            const specStyle = getSpecStyle(lawyer.specialization);
            const isSelected = selectedLawyer?.user_id === lawyer.user_id;
            return (
              <div
                key={lawyer.user_id}
                className="crm-card"
                style={{
                  padding: '20px', cursor: 'pointer', transition: 'all 0.2s',
                  borderColor: isSelected ? T : '#e5e7eb',
                  boxShadow: isSelected ? `0 0 0 2px rgba(15,118,110,0.15)` : undefined,
                }}
                onClick={() => setSelectedLawyer(isSelected ? null : lawyer)}
              >
                {/* Top row */}
                <div style={{ display: 'flex', gap: '14px', marginBottom: '14px' }}>
                  {/* Avatar */}
                  <div style={{
                    width: '52px', height: '52px', flexShrink: 0,
                    background: `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
                    borderRadius: '12px', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '17px', fontWeight: '800', color: 'white',
                  }}>
                    {getInitials(lawyer.full_name || 'LA')}
                  </div>

                  {/* Name + spec */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                      <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        Adv. {lawyer.full_name}
                      </h3>
                      <Shield size={13} color={T} fill="rgba(15,118,110,0.12)" style={{ flexShrink: 0 }} />
                      {lawyer.is_demo && (
                        <span style={{ fontSize: '9px', fontWeight: '700', padding: '1px 5px', borderRadius: '4px', background: 'rgba(234,179,8,0.12)', color: '#92400E', flexShrink: 0 }}>
                          DEMO
                        </span>
                      )}
                    </div>
                    <span style={{
                      display: 'inline-block', fontSize: '11px', fontWeight: '600',
                      padding: '2px 8px', borderRadius: '99px',
                      background: specStyle.bg, color: specStyle.color,
                    }}>
                      {lawyer.specialization || 'General Practice'}
                    </span>
                  </div>

                  {/* Rating */}
                  {lawyer.rating && (
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <StarRating rating={lawyer.rating} />
                      {lawyer.cases_handled !== undefined && (
                        <p style={{ fontSize: '10px', color: '#9ca3af', margin: '3px 0 0', textAlign: 'right' }}>
                          {lawyer.cases_handled} cases
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
                  <div style={{ padding: '8px', background: '#f9fafb', borderRadius: '7px', textAlign: 'center' }}>
                    <p style={{ fontSize: '9px', color: '#9ca3af', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Experience</p>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0 }}>
                      {lawyer.experience_years ? `${lawyer.experience_years} yrs` : '—'}
                    </p>
                  </div>
                  <div style={{ padding: '8px', background: '#f9fafb', borderRadius: '7px', textAlign: 'center' }}>
                    <p style={{ fontSize: '9px', color: '#9ca3af', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Location</p>
                    <p style={{ fontSize: '12px', fontWeight: '700', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {lawyer.service_city || '—'}
                    </p>
                  </div>
                  <div style={{ padding: '8px', background: 'rgba(15,118,110,0.06)', borderRadius: '7px', textAlign: 'center' }}>
                    <p style={{ fontSize: '9px', color: '#9ca3af', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</p>
                    <p style={{ fontSize: '12px', fontWeight: '700', color: T, margin: 0 }}>Verified ✓</p>
                  </div>
                </div>

                {/* Bio */}
                {lawyer.bio && (
                  <p style={{
                    fontSize: '12px', color: '#6b7280', margin: '0 0 14px', lineHeight: '1.55',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {lawyer.bio}
                  </p>
                )}

                {/* Location + bar no */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#6b7280' }}>
                    <MapPin size={11} color="#9ca3af" />
                    {[lawyer.service_city, lawyer.service_province].filter(Boolean).join(', ') || '—'}
                  </span>
                  {lawyer.bar_license_no && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#6b7280' }}>
                      <Briefcase size={11} color="#9ca3af" />
                      {lawyer.bar_license_no}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: 'center', fontSize: '12px', padding: '8px 12px' }}
                    onClick={e => {
                      e.stopPropagation();
                      if (lawyer.is_demo) {
                        toast('This is a demo profile. Register as a lawyer to appear here!', { icon: 'ℹ️' });
                      } else {
                        toast.success(`Consultation request sent to Adv. ${lawyer.full_name}`);
                      }
                    }}
                  >
                    <Scale size={13} />
                    Consult
                  </button>
                  {/* Rate button */}
                  {!lawyer.is_demo && (
                    <button
                      onClick={e => { e.stopPropagation(); setRatingLawyer(lawyer); setRatingValue(0); setRatingReview(''); }}
                      title="Rate this lawyer"
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '36px', borderRadius: '8px', border: '1px solid #FDE68A',
                        background: '#FFFBEB', color: '#CA8A04', cursor: 'pointer', flexShrink: 0,
                      }}
                    >
                      <Star size={13} />
                    </button>
                  )}
                  {lawyer.phone && (
                    <a
                      href={`tel:${lawyer.phone}`}
                      onClick={e => e.stopPropagation()}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '36px', borderRadius: '8px', border: '1px solid #e5e7eb',
                        background: 'white', color: '#374151', textDecoration: 'none',
                        transition: 'all 0.15s', flexShrink: 0,
                      }}
                      title={lawyer.phone}
                    >
                      <Phone size={13} />
                    </a>
                  )}
                  <button
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '36px', borderRadius: '8px', border: '1px solid #e5e7eb',
                      background: 'white', color: '#374151', cursor: 'pointer', flexShrink: 0,
                    }}
                    onClick={e => { e.stopPropagation(); toast('Messaging feature coming soon!', { icon: '💬' }); }}
                    title="Message"
                  >
                    <MessageSquare size={13} />
                  </button>
                </div>

                {/* Match score — expanded when selected */}
                {isSelected && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f3f4f6' }}>
                    <LawyerMatchScore
                      lawyer={{
                        name: `Adv. ${lawyer.full_name}`,
                        specialization: lawyer.specialization || 'General Practice',
                        service_city: lawyer.service_city || lawyer.service_province || 'Pakistan',
                        rating: lawyer.rating || 4.0,
                        experience_years: lawyer.experience_years || 5,
                        cases_handled: lawyer.cases_handled || 0,
                      }}
                      caseCategory={searchSpec || 'General'}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Rating Modal ─────────────────────────────────────────────────── */}
      {ratingLawyer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Rate Adv. {ratingLawyer.full_name}</h2>
              <button onClick={() => setRatingLawyer(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                <X size={18} />
              </button>
            </div>

            {/* Stars */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
              {[1, 2, 3, 4, 5].map(i => (
                <button
                  key={i}
                  onMouseEnter={() => setRatingHover(i)}
                  onMouseLeave={() => setRatingHover(0)}
                  onClick={() => setRatingValue(i)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', transition: 'transform 0.1s' }}
                >
                  <Star
                    size={36}
                    fill={(ratingHover || ratingValue) >= i ? '#FBBF24' : 'none'}
                    color={(ratingHover || ratingValue) >= i ? '#FBBF24' : '#D1D5DB'}
                    style={{ transform: (ratingHover || ratingValue) >= i ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s' }}
                  />
                </button>
              ))}
            </div>

            {ratingValue > 0 && (
              <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#CA8A04', margin: '0 0 16px' }}>
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][ratingValue]}
              </p>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                Review (optional)
              </label>
              <textarea
                value={ratingReview}
                onChange={e => setRatingReview(e.target.value)}
                placeholder="Share your experience with this lawyer..."
                rows={3}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
            </div>

            <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 16px' }}>
              Note: You can only rate a lawyer after a case has been resolved with them.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setRatingLawyer(null)}>Cancel</button>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={submitRating}
                disabled={isSubmittingRating || ratingValue === 0}
              >
                {isSubmittingRating ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Star size={14} />}
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
