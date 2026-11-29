import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  Palette,
  Award,
  Calendar,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Skeleton from '../../components/common/Skeleton';

export const AdminAboutManager = () => {
  const { setPageTitle, refreshSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [artistName, setArtistName] = useState('Chulbul');
  const [shortBio, setShortBio] = useState('');
  const [story, setStory] = useState('');
  const [philosophy, setPhilosophy] = useState('');
  const [skillsMediums, setSkillsMediums] = useState([]);
  const [experienceTimeline, setExperienceTimeline] = useState([]);
  const [achievements, setAchievements] = useState([]);

  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    setPageTitle('About Page Manager | Admin');
    fetchProfile();
  }, [setPageTitle]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/settings/artist-profile');
      const data = res.data?.data;
      if (data) {
        setArtistName(data.artistName || 'Chulbul');
        setShortBio(data.shortBio || '');
        setStory(data.story || '');
        setPhilosophy(data.philosophy || '');
        setSkillsMediums(
          Array.isArray(data.skillsMediums)
            ? data.skillsMediums.map((s) => ({
                name: s.name || s.medium || '',
                experienceLevel:
                  s.experienceLevel ||
                  (s.proficiency ? `${s.proficiency}%` : 'Master'),
                description: s.description || '',
              }))
            : []
        );
        setExperienceTimeline(
          Array.isArray(data.experienceTimeline) ? data.experienceTimeline : []
        );
        setAchievements(
          Array.isArray(data.achievements) ? data.achievements : []
        );
        setPhotoPreview(data.photo?.url || '');
        setAvatarPreview(data.avatarIllustration?.url || '');
      }
    } catch (err) {
      toast.error('Failed to load artist profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('artistName', artistName.trim());
      fd.append('shortBio', shortBio.trim());
      fd.append('story', story.trim());
      fd.append('philosophy', philosophy.trim());
      fd.append(
        'skillsMediums',
        JSON.stringify(skillsMediums.filter((s) => s.name?.trim()))
      );
      fd.append(
        'experienceTimeline',
        JSON.stringify(experienceTimeline.filter((t) => t.year?.trim() || t.title?.trim()))
      );
      fd.append(
        'achievements',
        JSON.stringify(achievements.filter((a) => a.title?.trim()))
      );
      if (photoFile) fd.append('photo', photoFile);
      if (avatarFile) fd.append('avatarIllustration', avatarFile);

      await api.put('/settings/artist-profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshSettings();
      toast.success('Artist profile updated on About page');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save artist profile');
    } finally {
      setSaving(false);
    }
  };

  // Array helpers
  const updateItem = (setter, idx, field, value) => {
    setter((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (setter, idx) => {
    setter((prev) => prev.filter((_, i) => i !== idx));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-64 rounded-[18px]" />
        <Skeleton className="h-72 rounded-[24px]" />
        <Skeleton className="h-64 rounded-[24px]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Atelier Narrative</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            About Page Manager
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Curate your biography, artistic philosophy, signature mediums, and milestones.
          </p>
        </div>

        <Button type="submit" variant="pink" size="md" icon={Save} loading={saving}>
          Save Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Artist Identity & Story */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#f2f1f6]">
              <div className="w-8 h-8 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <h2 className="text-[17px] font-bold text-[#111827]">
                Identity & Studio Story
              </h2>
            </div>

            <Input
              label="Artist Name"
              required
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder="Chulbul"
            />

            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Short Editorial Bio
              </label>
              <textarea
                rows={2}
                value={shortBio}
                onChange={(e) => setShortBio(e.target.value)}
                placeholder="Self-taught visual artist specializing in expressive portraits..."
                className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Full Artistic Journey
              </label>
              <textarea
                rows={4}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Share how your love for charcoal, oil, and watercolor began..."
                className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Creative Philosophy Quote
              </label>
              <textarea
                rows={2}
                value={philosophy}
                onChange={(e) => setPhilosophy(e.target.value)}
                placeholder="Every painting captures feeling that photographs alone leave behind..."
                className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* Skills & Mediums */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f1f6]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  Mediums & Craft Expertise
                </h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() =>
                  setSkillsMediums((prev) => [
                    ...prev,
                    { name: '', experienceLevel: 'Master', description: '' },
                  ])
                }
              >
                Add Medium
              </Button>
            </div>

            {skillsMediums.length === 0 ? (
              <p className="text-[13px] text-[#8e8e93] py-2">
                No mediums added yet. Click &ldquo;Add Medium&rdquo; to list your specialties.
              </p>
            ) : (
              <div className="space-y-3">
                {skillsMediums.map((skill, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#ff0155]">
                        Medium #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(setSkillsMediums, idx)}
                        className="w-7 h-7 rounded-full bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center transition-colors shadow-sm"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        label="Medium Name"
                        placeholder="e.g. Charcoal & Graphite"
                        value={skill.name}
                        onChange={(e) =>
                          updateItem(setSkillsMediums, idx, 'name', e.target.value)
                        }
                      />
                      <Input
                        label="Level / Proficiency"
                        placeholder="e.g. 9 Years / Master"
                        value={skill.experienceLevel}
                        onChange={(e) =>
                          updateItem(
                            setSkillsMediums,
                            idx,
                            'experienceLevel',
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <Input
                      label="Highlight Note"
                      placeholder="Deep contrast textures on cotton paper..."
                      value={skill.description}
                      onChange={(e) =>
                        updateItem(
                          setSkillsMediums,
                          idx,
                          'description',
                          e.target.value
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Experience Timeline */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f1f6]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  Experience Timeline
                </h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() =>
                  setExperienceTimeline((prev) => [
                    ...prev,
                    { year: '', title: '', description: '' },
                  ])
                }
              >
                Add Milestone
              </Button>
            </div>

            {experienceTimeline.length === 0 ? (
              <p className="text-[13px] text-[#8e8e93] py-2">
                Add key years and studio milestones to display on your About page.
              </p>
            ) : (
              <div className="space-y-3">
                {experienceTimeline.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#ff0155]">
                        Milestone #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(setExperienceTimeline, idx)}
                        className="w-7 h-7 rounded-full bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center transition-colors shadow-sm"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Input
                        label="Year"
                        placeholder="2021"
                        value={item.year}
                        onChange={(e) =>
                          updateItem(
                            setExperienceTimeline,
                            idx,
                            'year',
                            e.target.value
                          )
                        }
                      />
                      <div className="sm:col-span-2">
                        <Input
                          label="Milestone Title"
                          placeholder="National Portrait Showcase"
                          value={item.title}
                          onChange={(e) =>
                            updateItem(
                              setExperienceTimeline,
                              idx,
                              'title',
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                    <Input
                      label="Summary"
                      placeholder="Brief description of what happened..."
                      value={item.description}
                      onChange={(e) =>
                        updateItem(
                          setExperienceTimeline,
                          idx,
                          'description',
                          e.target.value
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f1f6]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  Awards & Exhibitions
                </h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() =>
                  setAchievements((prev) => [
                    ...prev,
                    { year: '', title: '', organization: '' },
                  ])
                }
              >
                Add Award
              </Button>
            </div>

            {achievements.length === 0 ? (
              <p className="text-[13px] text-[#8e8e93] py-2">
                Highlight art competitions, exhibitions, or press mentions.
              </p>
            ) : (
              <div className="space-y-3">
                {achievements.map((ach, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#ff0155]">
                        Award #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(setAchievements, idx)}
                        className="w-7 h-7 rounded-full bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center transition-colors shadow-sm"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Input
                        label="Year"
                        placeholder="2024"
                        value={ach.year}
                        onChange={(e) =>
                          updateItem(setAchievements, idx, 'year', e.target.value)
                        }
                      />
                      <Input
                        label="Title"
                        placeholder="Best Realism Entry"
                        value={ach.title}
                        onChange={(e) =>
                          updateItem(setAchievements, idx, 'title', e.target.value)
                        }
                      />
                      <Input
                        label="Organization"
                        placeholder="All India Fine Arts"
                        value={ach.organization}
                        onChange={(e) =>
                          updateItem(
                            setAchievements,
                            idx,
                            'organization',
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Portraits */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <h2 className="text-[17px] font-bold text-[#111827]">
              Artist Portrait
            </h2>
            <p className="text-[12px] text-[#6e6e73] leading-relaxed">
              Displayed beside your studio bio on the public About page.
            </p>

            <div className="aspect-[4/5] w-full rounded-[18px] overflow-hidden bg-[#f8f7fb] border border-[#eae9ee]">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Artist portrait"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#8e8e93] text-[13px]">
                  No portrait uploaded
                </div>
              )}
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-[#ffe5ee] text-[#ff0155] hover:bg-[#ffd4e3] text-[13px] font-bold cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>{photoFile ? photoFile.name : 'Upload Artist Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPhotoFile(file);
                    setPhotoPreview(URL.createObjectURL(file));
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="bg-white rounded-[24px] border border-[#eae9ee] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4">
            <h2 className="text-[17px] font-bold text-[#111827]">
              Studio Sketch Avatar
            </h2>
            <p className="text-[12px] text-[#6e6e73] leading-relaxed">
              Optional illustrated signature avatar or studio emblem.
            </p>

            {avatarPreview && (
              <div className="w-28 h-28 mx-auto rounded-full overflow-hidden border-2 border-[#ffe5ee] bg-[#f8f7fb]">
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-[#f2f1f6] text-[#111827] hover:bg-[#e5e4ea] text-[13px] font-semibold cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#ff0457]" />
              <span>{avatarFile ? avatarFile.name : 'Upload Illustration'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAvatarFile(file);
                    setAvatarPreview(URL.createObjectURL(file));
                  }
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};

export default AdminAboutManager;
