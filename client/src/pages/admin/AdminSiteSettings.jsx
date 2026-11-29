import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  Sparkles,
  Globe,
  HelpCircle,
  Tag,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Skeleton from '../../components/common/Skeleton';

const SETTINGS_TABS = [
  { id: 'branding', label: 'Branding & Hero', icon: Sparkles },
  { id: 'pricing', label: 'Pricing & FAQ', icon: Tag },
  { id: 'seo', label: 'Social & SEO', icon: Globe },
  { id: 'legal', label: 'Legal Policies', icon: FileText },
];

export const AdminSiteSettings = () => {
  const { setPageTitle, refreshSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('branding');

  const [siteName, setSiteName] = useState("chulbul's art");
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroCtaText, setHeroCtaText] = useState('');
  const [footerTagline, setFooterTagline] = useState('');

  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [socialLinks, setSocialLinks] = useState({
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  });

  const [faq, setFaq] = useState([]);
  const [pricingGuide, setPricingGuide] = useState([]);

  const [termsContent, setTermsContent] = useState('');
  const [privacyContent, setPrivacyContent] = useState('');
  const [refundContent, setRefundContent] = useState('');

  const [logoPreview, setLogoPreview] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [faviconPreview, setFaviconPreview] = useState('');
  const [faviconFile, setFaviconFile] = useState(null);
  const [heroImagePreview, setHeroImagePreview] = useState('');
  const [heroImageFile, setHeroImageFile] = useState(null);

  useEffect(() => {
    setPageTitle('Site Settings | Admin');
    fetchSettings();
  }, [setPageTitle]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/settings');
      const d = res.data?.data;
      if (d) {
        setSiteName(d.siteName || "chulbul's art");
        setHeroTitle(d.heroTitle || '');
        setHeroSubtitle(d.heroSubtitle || '');
        setHeroCtaText(d.heroCtaText || '');
        setFooterTagline(d.footerTagline || '');
        setSeoTitle(d.seoTitle || '');
        setSeoDescription(d.seoDescription || '');
        setSocialLinks({
          instagram: d.socialLinks?.instagram || '',
          facebook: d.socialLinks?.facebook || '',
          youtube: d.socialLinks?.youtube || '',
          twitter: d.socialLinks?.twitter || '',
        });
        setFaq(Array.isArray(d.faq) ? d.faq : []);
        setPricingGuide(Array.isArray(d.pricingGuide) ? d.pricingGuide : []);
        setTermsContent(d.termsContent || '');
        setPrivacyContent(d.privacyContent || '');
        setRefundContent(d.refundContent || '');
        setLogoPreview(d.logo?.url || '');
        setFaviconPreview(d.favicon?.url || '');
        setHeroImagePreview(d.heroImage?.url || '');
      }
    } catch (err) {
      toast.error('Failed to load site settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('siteName', siteName.trim() || "chulbul's art");
      fd.append('heroTitle', heroTitle);
      fd.append('heroSubtitle', heroSubtitle);
      fd.append('heroCtaText', heroCtaText);
      fd.append('footerTagline', footerTagline);
      fd.append('seoTitle', seoTitle);
      fd.append('seoDescription', seoDescription);
      fd.append('socialLinks', JSON.stringify(socialLinks));
      fd.append(
        'faq',
        JSON.stringify(faq.filter((item) => item.question?.trim() && item.answer?.trim()))
      );
      fd.append(
        'pricingGuide',
        JSON.stringify(
          pricingGuide.filter((p) => p.category?.trim() && p.size?.trim())
        )
      );
      fd.append('termsContent', termsContent);
      fd.append('privacyContent', privacyContent);
      fd.append('refundContent', refundContent);

      if (logoFile) fd.append('logo', logoFile);
      if (faviconFile) fd.append('favicon', faviconFile);
      if (heroImageFile) fd.append('heroImage', heroImageFile);

      await api.put('/settings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshSettings();
      toast.success('Studio settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const updateListItem = (setter, idx, field, value) => {
    setter((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeListItem = (setter, idx) => {
    setter((prev) => prev.filter((_, i) => i !== idx));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-64 rounded-[18px]" />
        <Skeleton className="h-12 w-full max-w-lg rounded-full" />
        <Skeleton className="h-96 rounded-[24px]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Global Storefront</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Site Settings
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Control studio identity, hero copy, commission tiers, FAQs, SEO, and legal policies.
          </p>
        </div>

        <Button type="submit" variant="pink" size="md" icon={Save} loading={saving}>
          Save Settings
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-full border border-[#eae9ee] shadow-sm w-fit max-w-full overflow-x-auto">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#ff0457] text-white shadow-[0_4px_12px_rgba(255,4,87,0.28)]'
                  : 'text-[#6e6e73] hover:text-[#111827]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Branding & Hero */}
      {activeTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <h2 className="text-[17px] font-bold text-[#111827] pb-3 border-b border-[#f2f1f6]">
              Studio Copy & Headline
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Brand / Studio Name"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="chulbul's art"
              />
              <Input
                label="Hero Primary CTA Label"
                value={heroCtaText}
                onChange={(e) => setHeroCtaText(e.target.value)}
                placeholder="Order Your Custom Art"
              />
            </div>

            <Input
              label="Hero Headline"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              placeholder="Handmade, Personalized Art Made Exclusively For You"
            />

            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Hero Subheadline
              </label>
              <textarea
                rows={3}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all resize-none"
              />
            </div>

            <Input
              label="Footer Studio Tagline"
              value={footerTagline}
              onChange={(e) => setFooterTagline(e.target.value)}
              placeholder="Crafting memories onto canvas with devotion..."
            />
          </div>

          <div className="lg:col-span-4 space-y-6">
            {/* Hero Feature Image */}
            <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-3.5">
              <h3 className="text-[15px] font-bold text-[#111827]">Hero Artwork Image</h3>
              {heroImagePreview && (
                <div className="aspect-[16/10] rounded-[16px] overflow-hidden bg-[#f8f7fb] border border-[#eae9ee]">
                  <img
                    src={heroImagePreview}
                    alt="Hero"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#ffe5ee] text-[#ff0155] hover:bg-[#ffd4e3] text-[13px] font-bold cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>{heroImageFile ? heroImageFile.name : 'Replace Hero Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setHeroImageFile(file);
                      setHeroImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {/* Logo & Favicon */}
            <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
              <h3 className="text-[15px] font-bold text-[#111827]">Logo & Favicon</h3>

              <div className="space-y-2">
                <p className="text-[12px] font-semibold text-[#6e6e73]">Custom Logo</p>
                {logoPreview && (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    className="h-10 object-contain rounded-lg bg-[#f8f7fb] p-1 border border-[#eae9ee]"
                  />
                )}
                <label className="flex items-center justify-center gap-2 py-2 px-4 rounded-full bg-[#f2f1f6] hover:bg-[#e5e4ea] text-[12px] font-semibold text-[#111827] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#ff0457]" />
                  <span>{logoFile ? logoFile.name : 'Upload Logo PNG/SVG'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setLogoFile(file);
                        setLogoPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#f2f1f6]">
                <p className="text-[12px] font-semibold text-[#6e6e73]">Browser Favicon</p>
                {faviconPreview && (
                  <img
                    src={faviconPreview}
                    alt="Favicon"
                    className="w-9 h-9 object-contain rounded-lg bg-[#f8f7fb] p-1 border border-[#eae9ee]"
                  />
                )}
                <label className="flex items-center justify-center gap-2 py-2 px-4 rounded-full bg-[#f2f1f6] hover:bg-[#e5e4ea] text-[12px] font-semibold text-[#111827] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#ff0457]" />
                  <span>{faviconFile ? faviconFile.name : 'Upload Favicon'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFaviconFile(file);
                        setFaviconPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Pricing Guide & FAQ */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          {/* Pricing Guide Rows */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f1f6]">
              <div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  Commission Pricing Guide Tiers
                </h2>
                <p className="text-[12px] text-[#6e6e73]">
                  Displayed on your public Pricing Guide page so collectors know size rates upfront.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() =>
                  setPricingGuide((prev) => [
                    ...prev,
                    { category: '', medium: '', size: '', startingPrice: 1500, description: '' },
                  ])
                }
              >
                Add Tier
              </Button>
            </div>

            {pricingGuide.length === 0 ? (
              <p className="text-[13px] text-[#8e8e93] py-2">
                No custom pricing rows saved yet. Click &ldquo;Add Tier&rdquo; to create pricing brackets.
              </p>
            ) : (
              <div className="space-y-3">
                {pricingGuide.map((tier, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#ff0155]">
                        Tier #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeListItem(setPricingGuide, idx)}
                        className="w-7 h-7 rounded-full bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <Input
                        label="Category"
                        placeholder="Pencil Portrait"
                        value={tier.category}
                        onChange={(e) =>
                          updateListItem(setPricingGuide, idx, 'category', e.target.value)
                        }
                      />
                      <Input
                        label="Medium"
                        placeholder="Charcoal"
                        value={tier.medium}
                        onChange={(e) =>
                          updateListItem(setPricingGuide, idx, 'medium', e.target.value)
                        }
                      />
                      <Input
                        label="Canvas / Paper Size"
                        placeholder="A3 (11.7 x 16.5 in)"
                        value={tier.size}
                        onChange={(e) =>
                          updateListItem(setPricingGuide, idx, 'size', e.target.value)
                        }
                      />
                      <Input
                        label="Starting Price (₹)"
                        type="number"
                        min="0"
                        value={tier.startingPrice}
                        onChange={(e) =>
                          updateListItem(
                            setPricingGuide,
                            idx,
                            'startingPrice',
                            Number(e.target.value)
                          )
                        }
                      />
                    </div>
                    <Input
                      label="Notes"
                      placeholder="Single subject head-and-shoulders study, archival packed..."
                      value={tier.description}
                      onChange={(e) =>
                        updateListItem(setPricingGuide, idx, 'description', e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Frequently Asked Questions */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f1f6]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  Frequently Asked Questions
                </h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() =>
                  setFaq((prev) => [...prev, { question: '', answer: '' }])
                }
              >
                Add Question
              </Button>
            </div>

            {faq.length === 0 ? (
              <p className="text-[13px] text-[#8e8e93] py-2">
                Add common commission questions about framing, delivery time, and reference photos.
              </p>
            ) : (
              <div className="space-y-3">
                {faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#ff0155]">
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeListItem(setFaq, idx)}
                        className="w-7 h-7 rounded-full bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Input
                      label="Question"
                      placeholder="How do custom art commissions work?"
                      value={item.question}
                      onChange={(e) =>
                        updateListItem(setFaq, idx, 'question', e.target.value)
                      }
                    />
                    <div>
                      <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                        Answer
                      </label>
                      <textarea
                        rows={2}
                        value={item.answer}
                        onChange={(e) =>
                          updateListItem(setFaq, idx, 'answer', e.target.value)
                        }
                        className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3 text-[13px] text-[#111827] focus:border-[#ff0457] focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Social & SEO */}
      {activeTab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <h2 className="text-[17px] font-bold text-[#111827] pb-3 border-b border-[#f2f1f6]">
              Social Channels
            </h2>
            <Input
              label="Instagram URL"
              value={socialLinks.instagram}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, instagram: e.target.value })
              }
              placeholder="https://instagram.com/..."
            />
            <Input
              label="YouTube URL"
              value={socialLinks.youtube}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, youtube: e.target.value })
              }
              placeholder="https://youtube.com/..."
            />
            <Input
              label="Facebook URL"
              value={socialLinks.facebook}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, facebook: e.target.value })
              }
              placeholder="https://facebook.com/..."
            />
            <Input
              label="X / Twitter URL"
              value={socialLinks.twitter}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, twitter: e.target.value })
              }
              placeholder="https://x.com/..."
            />
          </div>

          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <h2 className="text-[17px] font-bold text-[#111827] pb-3 border-b border-[#f2f1f6]">
              Search Engine Metadata (SEO)
            </h2>
            <Input
              label="Default Meta Title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="chulbul's art | Custom Art Commission & Showcase"
            />
            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Meta Description
              </label>
              <textarea
                rows={4}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Discover handmade portraits, paintings, and bespoke commissions..."
                className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] focus:border-[#ff0457] focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Legal Policies */}
      {activeTab === 'legal' && (
        <div className="space-y-6">
          {[
            {
              label: 'Terms of Service (Markdown supported)',
              value: termsContent,
              setter: setTermsContent,
            },
            {
              label: 'Privacy Policy (Markdown supported)',
              value: privacyContent,
              setter: setPrivacyContent,
            },
            {
              label: 'Refund & Cancellation Policy (Markdown supported)',
              value: refundContent,
              setter: setRefundContent,
            },
          ].map((doc, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-3"
            >
              <label className="block text-[15px] font-bold text-[#111827]">
                {doc.label}
              </label>
              <textarea
                rows={6}
                value={doc.value}
                onChange={(e) => doc.setter(e.target.value)}
                className="w-full bg-[#f8f7fb] rounded-[16px] border border-[#e2e2e7] p-4 text-[13px] font-mono text-[#111827] focus:bg-white focus:border-[#ff0457] focus:outline-none transition-all"
              />
            </div>
          ))}
        </div>
      )}
    </form>
  );
};

export default AdminSiteSettings;
