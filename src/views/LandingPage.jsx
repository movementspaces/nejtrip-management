import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Calendar, MapPin, Users, ArrowRight, Shield, Star, Clock, Menu, X } from 'lucide-react';
import { toWhatsAppUrl } from '../utils.js';
import CardFanCarousel from '../components/CardFanCarousel.jsx';

const carouselCards = [
  { imgUrl: "/images/paket-1.jpg", subtitle: "Open Trip Banda Neira", title: "4D3N Via Fastboat", cities: ["Ambon", "Banda Neira"], linkUrl: "/booking/index.html" },
  { imgUrl: "/images/paket-2.jpg", subtitle: "Open Trip Banda Neira", title: "4D3N Via Pelni", cities: ["Ambon", "Banda Neira"], linkUrl: "/booking/index.html" },
  { imgUrl: "/images/paket-3.jpg", subtitle: "Open Trip Banda Neira", title: "5D4N Via Pelni", cities: ["Jakarta", "Surabaya", "Makassar", "Bau-Bau", "Ambon", "Banda Neira"], linkUrl: "/booking/index.html" },
  { imgUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", subtitle: "Open Trip Maluku", title: "Ora Beach Explore", cities: ["Ambon", "Seram", "Ora Beach"], linkUrl: "/booking/index.html" },
  { imgUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80", subtitle: "Private Trip Banda Neira", title: "Banda Neira Via Fastboat", cities: ["Ambon", "Banda Neira"], linkUrl: "/booking/index.html" },
];

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const BLUE = '#22d3ee';

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}

const CountUp = ({ end, duration = 2000, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const [hasTriggered, setHasTriggered] = useState(false);
  const countRef = React.useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasTriggered) {
          setHasTriggered(true);
          let startTimestamp = null;
          const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            }
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.1 }
    );
    if (countRef.current) {
      observer.observe(countRef.current);
    }
    return () => observer.disconnect();
  }, [end, duration, hasTriggered]);

  return <span ref={countRef}>{count}{suffix}</span>;
};

export default function LandingPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function fetchTrips() {
      try {
        const { data, error } = await supabase
          .from('trips')
          .select('*')
          .order('departure_date', { ascending: true })
          .limit(6);
        
        if (error) throw error;
        setTrips(data || []);
      } catch (err) {
        console.error('Error fetching trips:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTrips();
  }, []);

  const handleBookNow = (trip) => {
    // Generate WhatsApp link for booking
    const adminPhone = '6281234567890'; // Replace with actual admin phone
    const message = `Halo Nejtrip, saya tertarik untuk booking trip: *${trip.name}* (Keberangkatan: ${trip.departure_date}). Mohon info lebih lanjut.`;
    const url = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans overflow-x-hidden selection:bg-cyan-500/30">
      
      {/* Full Hero with Background Image */}
      {/* 
        =============================================
        CARA MENGGANTI GAMBAR BACKGROUND:
        1. Siapkan foto Banda Neira yang Anda inginkan.
        2. Ganti nama filenya menjadi "hero-bg.jpg".
        3. Masukkan (copy/paste) file tersebut ke dalam folder:
           /Users/iyam/Documents/Nejtrip/public/images/
        =============================================
      */}
      <div className="relative min-h-[90vh] md:min-h-screen flex flex-col bg-gray-200 overflow-hidden">
        {/* Video Background */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0"
          poster="/images/hero-bg.jpg"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>

        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/40 pointer-events-none z-0"></div>

        {/* Navbar */}
        <nav className="relative z-50 w-full pt-6">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/logo-white.svg" alt="Nejtrip Logo" className="h-10 object-contain" />
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/90">
              <a href="#home" className="hover:text-white transition-colors">Beranda</a>
              <a href="#destinations" className="hover:text-white transition-colors">Destinasi</a>
              <a href="#features" className="hover:text-white transition-colors">Kenapa Kami</a>
              <a href="#contact" className="hover:text-white transition-colors">Kontak</a>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors relative z-[110]"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu Sidebar */}
          <div className={`fixed inset-y-0 right-0 w-[280px] bg-[#0f172a]/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-[100] transform transition-transform duration-300 ease-in-out md:hidden flex flex-col pt-28 px-8 gap-8 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <a href="#home" onClick={() => setIsMobileMenuOpen(false)} className="text-white/80 hover:text-white text-lg font-medium tracking-wide">Beranda</a>
            <a href="#destinations" onClick={() => setIsMobileMenuOpen(false)} className="text-white/80 hover:text-white text-lg font-medium tracking-wide">Destinasi</a>
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="text-white/80 hover:text-white text-lg font-medium tracking-wide">Kenapa Kami</a>
            <a href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="text-white/80 hover:text-white text-lg font-medium tracking-wide">Kontak</a>
          </div>

          {/* Overlay Background */}
          {isMobileMenuOpen && (
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] md:hidden transition-opacity duration-300" 
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}
        </nav>

        {/* Hero Content */}
        <section id="home" className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 text-center pt-10 pb-20 md:pb-32">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] md:text-xs font-semibold mb-6 md:mb-8">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span>Sahabat Perjalanan Terbaik Anda</span>
          </div>
          
          <h1 className="text-4xl leading-[1.15] sm:text-6xl md:text-7xl font-semibold tracking-tight mb-4 md:mb-6 text-white max-w-5xl drop-shadow-xl">
            Bukan sekadar liburan, ini tentang <br className="md:hidden" /> <span className="font-serif italic text-white font-medium">Pengalaman</span>
          </h1>
          
          <p className="max-w-sm sm:max-w-xl mx-auto text-sm sm:text-base md:text-lg text-white/95 mb-8 md:mb-10 font-light leading-relaxed drop-shadow">
            Jadikan setiap perjalanan Anda lebih bermakna dengan layanan open trip premium, fasilitas lengkap, dan teman perjalanan yang seru.
          </p>
          
          {/* Booking Button */}
          <div className="flex mt-2">
            <a 
              href="/booking/index.html"
              className="px-8 py-3 md:px-10 md:py-4 rounded-full bg-[#1092B6] text-white text-base md:text-lg font-bold hover:bg-[#1092B6]/90 hover:scale-105 transition-all duration-300 shadow-[0_10px_40px_rgba(16,146,182,0.4)]"
            >
              Booking Sekarang
            </a>
          </div>
        </section>
      </div>

      {/* Stats Section */}
      <section className="bg-white text-gray-900 py-20 md:py-32 px-6 relative z-20">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-32">
          
          {/* Left Side: Title */}
          <div className="lg:w-1/3">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-gray-900 leading-tight">
              Jejak <span className="font-serif italic text-[#1092B6]">Langkah</span> <br className="hidden lg:block"/> Bersama Kami
            </h2>
          </div>

          {/* Right Side: Description and Stats */}
          <div className="lg:w-2/3 flex flex-col justify-center">
            <p className="text-gray-500 text-base sm:text-lg leading-relaxed mb-12 md:mb-20 max-w-2xl">
              Kami percaya bahwa setiap perjalanan bukan sekadar mengunjungi tempat baru, melainkan tentang membangun cerita, menemukan pengalaman berharga, dan menciptakan kenangan yang tak terlupakan bersama orang-orang terbaik di setiap destinasi pilihan.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 md:gap-12">
              {/* Stat 1 */}
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <Users className="w-4 h-4 text-[#FB8000]" /> Klien
                </div>
                <h4 className="text-4xl sm:text-5xl lg:text-6xl font-light text-[#1092B6] mb-2 md:mb-4 tracking-tighter leading-none">
                  <CountUp end={500} suffix="+" />
                </h4>
                <p className="text-gray-500 text-xs md:text-sm leading-relaxed pr-4">
                  Peserta yang telah mempercayakan momen liburan berharga mereka kepada kami.
                </p>
              </div>

              {/* Stat 2 */}
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <MapPin className="w-4 h-4 text-[#FB8000]" /> Perjalanan
                </div>
                <h4 className="text-4xl sm:text-5xl lg:text-6xl font-light text-[#1092B6] mb-2 md:mb-4 tracking-tighter leading-none">
                  <CountUp end={100} suffix="+" />
                </h4>
                <p className="text-gray-500 text-xs md:text-sm leading-relaxed pr-4">
                  Total open trip & private trip yang sukses kami selenggarakan.
                </p>
              </div>

              {/* Stat 3 */}
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-xs md:text-sm font-medium mb-3 md:mb-4">
                  <Star className="w-4 h-4 text-[#FB8000]" /> Kepuasan
                </div>
                <h4 className="text-4xl sm:text-5xl lg:text-6xl font-light text-[#1092B6] mb-2 md:mb-4 tracking-tighter leading-none">
                  <CountUp end={98} suffix="%" />
                </h4>
                <p className="text-gray-500 text-xs md:text-sm leading-relaxed pr-4">
                  Dari peserta melaporkan pengalaman perjalanan yang sangat memuaskan.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Destinations Section */}
      <section id="destinations" className="py-20 md:py-32 px-6 relative bg-white text-gray-900">
        <div className="max-w-7xl mx-auto">
          {/* Header Row */}
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-gray-900 leading-tight mb-4">
              Pilihan <span className="font-serif italic text-[#1092B6]">Trip</span> Kami
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              Jelajahi berbagai destinasi eksotik dengan paket perjalanan yang dirancang khusus untuk memberikan pengalaman liburan yang tak terlupakan.
            </p>
          </div>

          <CardFanCarousel cards={carouselCards} />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-gray-900 leading-tight mb-4">
              Kenapa <span className="font-serif italic text-[#1092B6]">Memilih</span> Nejtrip?
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              Kami menghadirkan standar pelayanan tertinggi untuk memastikan setiap detik liburan Anda berlalu dengan sempurna.
            </p>
          </div>

          {/* Bento Grid - 5 Items (4 Columns Layout) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:auto-rows-[280px]">
            
            {/* 1. Destinasi Spesial (Tall) */}
            <div className="md:col-span-1 md:row-span-2 bg-[#f8f8f8] rounded-3xl overflow-hidden relative group flex flex-col border border-gray-100 min-h-[400px] md:min-h-0">
              <div className="p-8 pb-0 relative z-20">
                <div className="flex items-center gap-2 mb-6 px-4 py-2 bg-orange-50 rounded-full border border-orange-100 shadow-sm w-max">
                  <MapPin className="w-4 h-4 text-[#FB8000]" />
                  <span className="text-xs font-semibold text-[#FB8000]">Eksklusif</span>
                </div>
                <h3 className="text-3xl font-medium text-gray-900 mb-4 tracking-tight leading-tight">Destinasi Spesial</h3>
                <p className="text-gray-500 leading-relaxed text-sm">Eksplorasi spot-spot tersembunyi (*hidden gems*) yang memukau dan jarang diketahui turis biasa.</p>
              </div>
              <div className="mt-auto h-3/5 w-full relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
                <img src="https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&q=80&w=600" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" alt="Destinasi" />
              </div>
            </div>

            {/* 2. Dokumentasi Estetik (Wide) */}
            <div className="md:col-span-2 md:row-span-1 bg-gradient-to-br from-[#FB8000] to-[#1092B6] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between overflow-hidden relative group min-h-[280px]">
              <div className="relative z-20 md:w-3/5 text-white">
                <h3 className="text-2xl sm:text-3xl font-medium mb-3 tracking-tight">Dokumentasi Estetik</h3>
                <p className="text-white/90 leading-relaxed text-sm mb-6 md:pr-4">Abadikan momen epik Anda. Kamera mirrorless profesional & drone (Mavic) siap mendokumentasikan setiap sudut keindahan tanpa biaya tambahan.</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-5 py-2 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">Mirrorless</span>
                  <span className="px-5 py-2 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">Drone 4K</span>
                </div>
              </div>
              <div className="w-full md:w-1/2 h-44 mt-6 md:mt-0 md:h-[130%] relative md:absolute md:right-0 md:top-1/2 md:-translate-y-1/2 md:translate-x-12 group-hover:md:translate-x-6 transition-transform duration-700 ease-out z-10">
                <img src="https://images.unsplash.com/photo-1516961642265-531546e84af2?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover rounded-2xl md:rounded-tl-3xl shadow-2xl md:-rotate-12 group-hover:md:-rotate-6 transition-transform duration-700" alt="Kamera" />
              </div>
            </div>

            {/* 3. Berlegalitas Resmi (Square) */}
            <div className="md:col-span-1 md:row-span-1 bg-[#f8f8f8] rounded-3xl p-8 flex flex-col justify-between overflow-hidden relative group border border-gray-100 min-h-[280px]">
              <div className="relative z-10">
                <h3 className="text-2xl font-medium text-gray-900 mb-2 tracking-tight">Berlegalitas Resmi<br/>Dinas Pariwisata</h3>
                <p className="text-gray-500 leading-relaxed text-sm">Aman dan terpercaya. Kami beroperasi secara resmi di bawah pengawasan hukum.</p>
              </div>
              <div className="mt-4 flex justify-end items-end h-20 relative">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 group-hover:rotate-12 transition-transform duration-500">
                  <Shield className="w-8 h-8 text-[#1092B6]" />
                </div>
              </div>
            </div>

            {/* 4. Semua Sudah Diatur (Square) */}
            <div className="md:col-span-1 md:row-span-1 bg-[#f8f8f8] rounded-3xl p-8 flex flex-col justify-between overflow-hidden relative group border border-gray-100 min-h-[280px]">
              <div className="relative z-10">
                <h3 className="text-2xl font-medium text-gray-900 mb-2 tracking-tight">Semua Sudah Diatur</h3>
                <p className="text-gray-500 leading-relaxed text-sm">Mulai dari tiket, penginapan eksklusif, transportasi AC, hingga makan sudah kami siapkan dengan sempurna.</p>
              </div>
              <div className="mt-4 flex justify-end items-end h-20 relative">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 flex items-center justify-center border border-teal-100 group-hover:-rotate-12 transition-transform duration-500">
                  <Calendar className="w-8 h-8 text-teal-600" />
                </div>
              </div>
            </div>

            {/* 5. Guide Berpengalaman (Wide) */}
            <div className="md:col-span-2 md:row-span-1 bg-[#f8f8f8] rounded-3xl p-8 flex flex-col justify-between overflow-hidden relative group border border-gray-100 min-h-[280px]">
              <div className="relative z-10 md:w-2/3">
                <h3 className="text-3xl font-medium text-gray-900 mb-3 tracking-tight">Guide Berpengalaman</h3>
                <p className="text-gray-500 leading-relaxed text-sm">Dipandu oleh pemandu lokal berlisensi yang menguasai medan, sejarah, dan siap melayani Anda dengan sepenuh hati.</p>
              </div>
              <div className="mt-4 md:mt-0 md:absolute md:right-8 md:bottom-8 flex items-end gap-3 z-20">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md group-hover:-translate-y-2 transition-transform duration-500 delay-75 bg-gray-100">
                  <img src="/images/guides/guide1.png" className="w-full h-full object-cover" alt="Guide 1" />
                </div>
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-lg group-hover:-translate-y-3 transition-transform duration-500 bg-gray-100">
                  <img src="/images/guides/guide2.jpg" className="w-full h-full object-cover" alt="Guide 2" />
                </div>
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md group-hover:-translate-y-1 transition-transform duration-500 delay-100 bg-gray-100">
                  <img src="/images/guides/guide3.jpg" className="w-full h-full object-cover" alt="Guide 3" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/50 pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white">
              N
            </div>
            <span className="text-lg font-bold text-gray-300">Nejtrip</span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Nejtrip Management. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
