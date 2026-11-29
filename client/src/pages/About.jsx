import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Sparkles,
  Award,
  CheckCircle2,
  Instagram,
  Facebook,
  Youtube,
  ArrowRight,
  ArrowUpRight,
  Brush,
  Layers,
  ShieldCheck,
  Heart,
  MapPin,
  Star,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { STUDIO_ARTWORKS } from '../data/studioFallbacks';
import api from '../services/api';

gsap.registerPlugin(ScrollTrigger);

const MEDIUM_CRAFT_PILLARS = [
  {
    num: '01',
    title: 'Charcoal & Graphite',
    spec: '300 GSM Acid-Free Cotton',
    desc: 'Velvety tonal depth, luminous eye highlights, and crisp micro-textures built layer upon layer.',
    img: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80',
    colors: ['#111827', '#6b7280', '#e5e7eb'],
    query: 'Charcoal',
  },
  {
    num: '02',
    title: 'Fine Watercolor',
    spec: 'Cold-Pressed Arches Sheet',
    desc: 'Poetic translucent washes that preserve soft light, gentle botanical warmth, and delicate emotion.',
    img: 'https://images.unsplash.com/photo-1582561424760-0321d75e81fa?auto=format&fit=crop&w=600&q=80',
    colors: ['#60a5fa', '#f472b6', '#fbbf24'],
    query: 'Watercolor',
  },
  {
    num: '03',
    title: 'Museum Oil on Canvas',
    spec: 'Hand-Primed Belgian Linen',
    desc: 'Rich archival oil pigments sculpted for generations of brilliance and gallery permanence.',
    img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    colors: ['#991b1b', '#d97706', '#1e3a8a'],
    query: 'Oil',
  },
  {
    num: '04',
    title: 'Palette Knife Acrylic',
    spec: 'Gallery Wrapped Deep Canvas',
    desc: 'Bold sculptural strokes and vibrant chromatic balance crafted for modern statement interiors.',
    img: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
    colors: ['#ff0457', '#38bdf8', '#a855f7'],
    query: 'Acrylic',
  },
];

const ATELIER_MILESTONES = [
  {
    step: '01',
    title: 'Story & Photo Reading',
    text: 'Every commission starts by studying your reference photographs, lighting, and personal backstory so expressions feel alive.',
  },
  {
    step: '02',
    title: 'Hand-Drafted Proportions',
    text: 'Outlines are mapped cleanly by eye and hand directly on archival paper or linen — never traced or digitally printed.',
  },
  {
    step: '03',
    title: 'Milestone Previews',
    text: 'Work-in-progress photos arrive right inside your Order Dashboard so you can approve details before final sealing.',
  },
  {
    step: '04',
    title: 'Varnished & Crated Delivery',
    text: 'Finished artworks receive UV fixative or gallery varnish, signed authenticity, and reinforced India & global shipping.',
  },
];

export const About = () => {
  const { artistProfile, settings, setPageTitle } = useSettings();
  const navigate = useNavigate();
  const [stripArtworks, setStripArtworks] = useState(STUDIO_ARTWORKS.slice(0, 4));
  const rootRef = useRef(null);

  useEffect(() => {
    setPageTitle('About the Artist');
    api
      .get('/artworks?limit=4')
      .then((res) => {
        if (res.data?.success && res.data.data?.length > 0) {
          setStripArtworks(res.data.data);
        }
      })
      .catch(() => {
        // Keep safe STUDIO_ARTWORKS defaults
      });
  }, [setPageTitle]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const profile = artistProfile || {
    artistName: 'Chulbul',
    shortBio:
      'Fine artist turning intimate memories, loved ones, and quiet moments into museum-grade originals crafted by hand.',
    story:
      "What began with late-night charcoal sketches on torn studio paper grew into Chulbul's Art — an independent atelier trusted by families across India for heirloom portraits and bespoke canvas paintings.\n\nEvery line is shaded with patience so your gift carries warmth a photograph alone can never hold.",
    philosophy: 'A custom painting should make the receiver pause, smile, and feel deeply remembered.',
  };

  const timelineItems =
    profile.experienceTimeline?.length > 0
      ? profile.experienceTimeline.map((item, idx) => ({
          step: String(idx + 1).padStart(2, '0'),
          title: item.title || item.role || `Milestone ${idx + 1}`,
          text: item.description || item.year || '',
        }))
      : ATELIER_MILESTONES;

  return (
    <div
      ref={rootRef}
      className="max-w-[1200px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-6 pb-20 space-y-6 sm:space-y-8"
    >
      {/* ============================================================== */}
      {/* 1. EDITORIAL ATELIER HERO (Desktop Split + Mobile Native Card) */}
      {/* ============================================================== */}
      <section className="about-reveal relative overflow-hidden rounded-[28px] bg-white border border-[#eae9ee] p-5 sm:p-9 lg:p-12 shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
        {/* Soft Sunlit Pastel Ambient Glow */}
        <div
          className="absolute -top-28 -right-28 w-80 h-80 rounded-full opacity-55 blur-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #ffe5ee 0%, #fff3d6 60%, transparent 100%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Portrait Showcase Column (First on Mobile, Right on Desktop via order) */}
          <div className="lg:col-span-5 lg:order-2 relative flex flex-col items-center">
            <div className="relative w-full max-w-[330px] aspect-[4/5] p-3 bg-white border border-[#111827]/15 shadow-[0_24px_60px_rgba(17,24,39,0.14)] rotate-[1.5deg]">
              <img
                src={
                  profile.photo?.url ||
                  'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80'
                }
                alt={`${profile.artistName} in studio`}
                className="w-full h-full object-cover"
              />
              {/* Washi tape top accent */}
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 bg-[#ffe5ee]/95 border border-[#ffc6da] -rotate-2" />
              {/* 4 Figma selection corner squares matching preloader signature */}
              <div className="stack-corner-square -top-[4px] -left-[4px]" />
              <div className="stack-corner-square -top-[4px] -right-[4px]" />
              <div className="stack-corner-square -bottom-[4px] -left-[4px]" />
              <div className="stack-corner-square -bottom-[4px] -right-[4px]" />
            </div>

            {/* Overlapping Handwritten Signature Pill */}
            <div className="relative -mt-5 z-20 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#111827] text-white shadow-xl">
              <span className="font-caveat text-2xl sm:text-[26px] leading-none">
                Hi, I&apos;m {profile.artistName}
              </span>
              <Heart className="w-4 h-4 text-[#ff0457] fill-[#ff0457]" />
            </div>
          </div>

          {/* Story & Atelier Stats Column */}
          <div className="lg:col-span-7 lg:order-1 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffe5ee] text-[#ff0155] text-[11px] font-bold uppercase tracking-wider">
                <Brush className="w-3 h-3" /> Behind The Easel
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f2f1f6] text-[#6e6e73] text-[11px] font-semibold">
                <MapPin className="w-3 h-3 text-[#ff0457]" /> India • Worldwide Crating
              </span>
            </div>

            <h1 className="editorial-serif text-4xl sm:text-5xl lg:text-6xl text-[#111827] font-normal leading-[1.02]">
              The Hands Behind Every Brushstroke
            </h1>

            <p className="text-[15px] sm:text-[16px] text-[#3c3c43] italic bg-[#f8f7fb] border-l-4 border-[#ff0457] pl-4 py-3 rounded-r-2xl leading-relaxed">
              &ldquo;{profile.shortBio}&rdquo;
            </p>

            <p className="text-[14px] text-[#6e6e73] leading-relaxed whitespace-pre-line">
              {profile.story}
            </p>

            {/* Clean Studio Stats Row */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 pt-1">
              {[
                { val: '350+', label: 'Original Works' },
                { val: '4', label: 'Fine Mediums' },
                { val: '4.9 ★', label: 'Collector Trust' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[16px] bg-[#f8f7fb] border border-[#eae9ee] px-3 py-3 text-center"
                >
                  <p className="text-[18px] sm:text-[22px] font-extrabold text-[#111827] leading-tight">
                    {stat.val}
                  </p>
                  <p className="text-[11px] font-medium text-[#6e6e73] mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/custom-order')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#ff0457] hover:bg-[#d90349] text-white text-[13px] font-bold shadow-[0_10px_28px_rgba(255,4,87,0.28)] transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Commission Custom Art</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#f2f1f6] hover:bg-[#e5e4ea] text-[#111827] text-[13px] font-semibold transition-colors"
              >
                <span>Browse Showcase</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. SIGNATURE MEDIUMS CRAFT GRID (2-col Mobile / 4-col Laptop)  */}
      {/* ============================================================== */}
      <section className="about-reveal space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <span className="eyebrow">Surfaces &amp; Craftsmanship</span>
            <h2 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#111827] leading-tight mt-0.5">
              Four Signature Atelier Mediums
            </h2>
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#ff0457] hover:underline"
          >
            <span>Compare sizes &amp; prices</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {MEDIUM_CRAFT_PILLARS.map((item) => (
            <Link
              key={item.num}
              to={`/gallery?medium=${encodeURIComponent(item.query)}`}
              className="group rounded-[20px] bg-white border border-[#eae9ee] overflow-hidden shadow-[0_6px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f8f7fb]">
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-sm text-[10px] font-extrabold tracking-wider text-[#111827] shadow-xs">
                  {item.num}
                </span>
              </div>

              <div className="p-3.5 sm:p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <h3 className="text-[14px] sm:text-[16px] font-bold text-[#111827] group-hover:text-[#ff0457] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#ff0155]">
                    {item.spec}
                  </p>
                  <p className="text-[12px] text-[#6e6e73] leading-snug line-clamp-3">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#f2f1f6] flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {item.colors.map((c) => (
                      <span
                        key={c}
                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#111827] group-hover:text-[#ff0457]">
                    Explore <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. MOODY DEEP MAROON "STUDIO PHILOSOPHY" CARD (Matches Home)   */}
      {/* ============================================================== */}
      <section
        className="about-reveal relative overflow-hidden rounded-[28px] p-7 sm:p-12 lg:p-14 text-center text-white space-y-5 shadow-[0_20px_60px_rgba(45,6,11,0.22)]"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #65121a 0%, #3d090f 58%, #1c0306 100%)',
        }}
      >
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffc2d7] text-[11px] font-bold uppercase tracking-widest">
          <Sparkles className="w-3 h-3" /> Studio Philosophy
        </span>

        <blockquote className="editorial-serif text-3xl sm:text-5xl lg:text-[54px] text-white font-normal leading-[1.08] max-w-4xl mx-auto">
          &ldquo;{profile.philosophy}&rdquo;
        </blockquote>

        <p className="font-caveat text-3xl text-[#ffc2d7]">— {profile.artistName}</p>

        <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5">
          {[
            '100% Hand-Painted',
            'Zero Prints or Traces',
            'Archival 100-Yr Pigments',
          ].map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[12px] font-medium text-white/90"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#ff0457]" />
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. ATELIER PROCESS & QUALITY PROMISE                           */}
      {/* ============================================================== */}
      <section className="about-reveal grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: 4-Step Studio Process */}
        <div className="lg:col-span-7 rounded-[24px] bg-white border border-[#eae9ee] p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] space-y-5">
          <div>
            <span className="eyebrow">Step By Step</span>
            <h2 className="text-[22px] sm:text-[26px] font-bold text-[#111827] tracking-[-0.02em] mt-0.5">
              How Every Artwork Is Crafted
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {timelineItems.map((m) => (
              <div
                key={m.step}
                className="rounded-[18px] bg-[#f8f7fb] border border-[#eae9ee] p-4 sm:p-5 space-y-2"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ffe5ee] text-[#ff0155] text-[11px] font-extrabold">
                  {m.step}
                </span>
                <h3 className="text-[14px] font-bold text-[#111827]">{m.title}</h3>
                <p className="text-[12px] text-[#6e6e73] leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Honors, Socials & Studio Previews */}
        <div className="lg:col-span-5 rounded-[24px] bg-white border border-[#eae9ee] p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-[18px] font-bold text-[#111827] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#ff0457]" />
              <span>Connect &amp; Studio Highlights</span>
            </h3>

            <ul className="space-y-2.5 text-[13px] text-[#3c3c43]">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#ff0457] shrink-0 mt-0.5" />
                <span>Plywood-reinforced crating for zero transit damage nationwide.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-[#ff0457] shrink-0 mt-0.5" />
                <span>Combine subjects from multiple photos onto a single harmonious portrait.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Star className="w-4 h-4 text-[#f59e0b] fill-[#f59e0b] shrink-0 mt-0.5" />
                <span>Direct chat inside your portal with sketch-stage approval.</span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {settings?.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f2f1f6] hover:bg-[#ffe5ee] hover:text-[#ff0155] text-[12px] font-semibold text-[#111827] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  Instagram
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f2f1f6] hover:bg-[#ffe5ee] hover:text-[#ff0155] text-[12px] font-semibold text-[#111827] transition-colors"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  Facebook
                </a>
              )}
              {settings?.socialLinks?.youtube && (
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f2f1f6] hover:bg-[#ffe5ee] hover:text-[#ff0155] text-[12px] font-semibold text-[#111827] transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5" />
                  YouTube
                </a>
              )}
            </div>
          </div>

          {stripArtworks.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e93]">
                Fresh From The Easel
              </p>
              <div className="grid grid-cols-4 gap-2">
                {stripArtworks.slice(0, 4).map((a) => (
                  <img
                    key={a._id}
                    src={a.coverImage?.url || a.images?.[0]?.url}
                    alt={a.title}
                    onClick={() => navigate(`/artworks/${a.slug}`)}
                    className="aspect-square rounded-[12px] object-cover cursor-pointer border border-[#eae9ee] hover:scale-105 transition-transform"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. BOTTOM BESPOKE COMMISSION CALLOUT                           */}
      {/* ============================================================== */}
      <section className="about-reveal rounded-[28px] bg-[#16161b] text-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#ffc2d7]">
            <Sparkles className="w-3.5 h-3.5 text-[#ff0457]" /> Ready When You Are
          </span>
          <h2 className="editorial-serif text-3xl sm:text-5xl text-white font-normal leading-tight">
            Have a Photograph Close to Your Heart?
          </h2>
          <p className="text-[13px] text-white/75">
            Upload your photo in 60 seconds and get a personalized quote directly from {profile.artistName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/custom-order')}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#ff0457] hover:bg-[#d90349] text-white text-[14px] font-bold shadow-[0_12px_30px_rgba(255,4,87,0.4)] transition-all hover:-translate-y-0.5 shrink-0"
        >
          <span>Start Your Commission</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};

export default About;
