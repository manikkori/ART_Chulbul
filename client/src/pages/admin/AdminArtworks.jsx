import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  ChevronDown,
  Clock,
  Upload,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { formatPrice } from '../../utils/formatters';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';

const EMPTY_FORM = {
  title: '',
  category: '',
  medium: '',
  dimensions: '',
  timeTaken: '',
  startingPrice: '',
  description: '',
  tags: '',
  isFeatured: false,
  isPublished: true,
};

export const AdminArtworks = () => {
  const { setPageTitle } = useSettings();
  const [artworks, setArtworks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [existingImages, setExistingImages] = useState([]);
  const [coverImageIndex, setCoverImageIndex] = useState(0);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  // Delete Confirm
  const [deletingArtwork, setDeletingArtwork] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setPageTitle('Manage Artworks | Admin');
    fetchData();
  }, [setPageTitle]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [artRes, catRes] = await Promise.all([
        api.get('/artworks?all=true&limit=100'),
        api.get('/categories?all=true'),
      ]);
      setArtworks(artRes.data?.data || []);
      setCategories(catRes.data?.data || []);
    } catch (err) {
      toast.error('Failed to load artworks catalog');
    } finally {
      setLoading(false);
    }
  };

  const filteredArtworks = useMemo(() => {
    return artworks.filter((art) => {
      const matchesSearch =
        !search.trim() ||
        art.title?.toLowerCase().includes(search.toLowerCase()) ||
        art.medium?.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(art.tags) &&
          art.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())));

      const artCatId = art.category?._id || art.category;
      const matchesCategory =
        categoryFilter === 'all' || artCatId === categoryFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && art.isPublished) ||
        (statusFilter === 'draft' && !art.isPublished) ||
        (statusFilter === 'featured' && art.isFeatured);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [artworks, search, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setExistingImages([]);
    setCoverImageIndex(0);
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEditModal = (art) => {
    setEditingId(art._id);
    setFormData({
      title: art.title || '',
      category: art.category?._id || art.category || '',
      medium: art.medium || '',
      dimensions: art.dimensions || '',
      timeTaken: art.timeTaken || '',
      startingPrice: art.startingPrice ?? '',
      description: art.description || '',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : '',
      isFeatured: Boolean(art.isFeatured),
      isPublished: art.isPublished !== false,
    });
    const imgs = art.images || [];
    setExistingImages(imgs);
    const currentCoverIdx = imgs.findIndex((i) => i.isCover);
    setCoverImageIndex(currentCoverIdx >= 0 ? currentCoverIdx : 0);
    setImageFiles([]);
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 5);
    setImageFiles(selected);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category || !formData.medium.trim() || !formData.dimensions.trim()) {
      toast.error('Please fill all required artwork fields');
      return;
    }
    if (!editingId && imageFiles.length === 0) {
      toast.error('Please upload at least one artwork image');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', formData.title.trim());
      fd.append('description', formData.description.trim());
      fd.append('category', formData.category);
      fd.append('medium', formData.medium.trim());
      fd.append('dimensions', formData.dimensions.trim());
      fd.append('timeTaken', formData.timeTaken.trim());
      fd.append('startingPrice', Number(formData.startingPrice) || 0);
      fd.append('tags', formData.tags);
      fd.append('isFeatured', String(formData.isFeatured));
      fd.append('isPublished', String(formData.isPublished));

      if (editingId && existingImages.length > 0) {
        fd.append('coverImageIndex', String(coverImageIndex));
      }

      imageFiles.forEach((file) => {
        fd.append('images', file);
      });

      if (editingId) {
        await api.put(`/artworks/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Artwork updated in catalog');
      } else {
        await api.post('/artworks', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Artwork published to catalog');
      }

      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save artwork');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingArtwork) return;
    setDeleting(true);
    try {
      await api.delete(`/artworks/${deletingArtwork._id}`);
      toast.success('Artwork deleted');
      setDeletingArtwork(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete artwork');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Portfolio Curation</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Studio Artworks
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            {artworks.length} piece{artworks.length === 1 ? '' : 's'} in your commission showcase catalog.
          </p>
        </div>

        <Button variant="pink" size="md" icon={Plus} onClick={openCreateModal}>
          Add Artwork
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-[24px] p-4 border border-[#eae9ee] shadow-[0_8px_24px_rgba(0,0,0,0.025)] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#8e8e93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by artwork title, medium, or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 bg-[#f2f1f6] rounded-full pl-11 pr-4 text-[13px] font-medium text-[#111827] placeholder-[#8e8e93] border border-transparent focus:border-[#ff0457] focus:bg-white focus:outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-48">
            <Layers className="w-3.5 h-3.5 text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-11 bg-[#f2f1f6] rounded-full pl-9 pr-8 text-[13px] font-semibold text-[#111827] border border-transparent focus:border-[#ff0457] focus:bg-white focus:outline-none appearance-none transition-all"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#8e8e93] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative flex-1 sm:w-44">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-11 bg-[#f2f1f6] rounded-full pl-4 pr-8 text-[13px] font-semibold text-[#111827] border border-transparent focus:border-[#ff0457] focus:bg-white focus:outline-none appearance-none transition-all"
            >
              <option value="all">All Visibility</option>
              <option value="published">Published Only</option>
              <option value="draft">Drafts Hidden</option>
              <option value="featured">Featured Only</option>
            </select>
            <ChevronDown className="w-4 h-4 text-[#8e8e93] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Artworks Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-[340px] rounded-[24px]" />
          ))}
        </div>
      ) : filteredArtworks.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No Artworks Found"
          description={
            search || categoryFilter !== 'all' || statusFilter !== 'all'
              ? 'No artworks match your active filters. Reset filters or add a new study.'
              : 'Your studio showcase is empty. Publish your first piece to attract custom commissions.'
          }
          actionText="Add First Artwork"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredArtworks.map((art) => {
            const thumbUrl = art.coverImage?.url || art.images?.[0]?.url;
            return (
              <div
                key={art._id}
                className="group bg-white rounded-[24px] border border-[#eae9ee] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col"
              >
                {/* Cover Media */}
                <div className="relative aspect-[4/3] bg-[#f8f7fb] overflow-hidden">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#c2c1c9]">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {art.isFeatured && (
                      <Badge variant="pink" size="sm" className="shadow-sm">
                        <Star className="w-3 h-3 fill-[#ff0457] text-[#ff0457]" /> Featured
                      </Badge>
                    )}
                    {!art.isPublished && (
                      <Badge variant="dark" size="sm">
                        <EyeOff className="w-3 h-3" /> Draft
                      </Badge>
                    )}
                  </div>

                  {/* Action Pills */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(art)}
                      className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-[#111827] hover:bg-[#ff0457] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      title="Edit artwork"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingArtwork(art)}
                      className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      title="Delete artwork"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-[15px] font-bold text-[#111827] leading-snug line-clamp-1">
                        {art.title}
                      </h3>
                      <span className="text-[14px] font-bold text-[#ff0457] whitespace-nowrap tabular-nums">
                        {formatPrice(art.startingPrice)}
                      </span>
                    </div>

                    <p className="text-[12px] text-[#6e6e73] line-clamp-1 mb-2.5">
                      {art.medium} · {art.dimensions}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#f2f1f6] flex items-center justify-between text-[11px] font-semibold text-[#8e8e93]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f2f1f6] text-[#111827] truncate max-w-[140px]">
                      {art.category?.name || 'Uncategorized'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {art.viewCount || 0}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingId ? 'Edit Artwork Study' : 'Publish New Artwork'}
        subtitle="Showcase original works with medium, dimensions, and commission base pricing."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Artwork Title"
              required
              placeholder="e.g. Moonlight Couple Study"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />

            <div>
              <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
                Category <span className="text-[#ff0457]">*</span>
              </label>
              <div className="relative">
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-[42px] bg-white rounded-[14px] border border-[#e2e2e7] px-3.5 pr-9 text-[14px] text-[#111827] focus:border-[#ff0457] focus:outline-none appearance-none"
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#8e8e93] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Medium"
              required
              placeholder="e.g. Charcoal on Cotton"
              value={formData.medium}
              onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
            />
            <Input
              label="Dimensions"
              required
              placeholder="e.g. 12 x 16 in"
              value={formData.dimensions}
              onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
            />
            <Input
              label="Starting Price (₹)"
              type="number"
              min="0"
              required
              placeholder="2500"
              value={formData.startingPrice}
              onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Time Invested"
              icon={Clock}
              placeholder="e.g. 18 hours across 4 days"
              value={formData.timeTaken}
              onChange={(e) => setFormData({ ...formData, timeTaken: e.target.value })}
            />
            <Input
              label="Search Tags (comma separated)"
              placeholder="portrait, wedding, charcoal, gift"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
              Artwork Story & Notes <span className="text-[#ff0457]">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="Describe pigments, paper GSM, framing notes, and texture details..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all resize-none"
            />
          </div>

          {/* Existing images + Cover selector when editing */}
          {editingId && existingImages.length > 0 && (
            <div className="bg-[#f8f7fb] rounded-[16px] p-3.5 border border-[#eae9ee]">
              <p className="text-[12px] font-semibold text-[#111827] mb-2">
                Existing Photos (click one to set as cover image)
              </p>
              <div className="flex flex-wrap gap-2.5">
                {existingImages.map((img, idx) => {
                  const isCover = coverImageIndex === idx;
                  return (
                    <button
                      type="button"
                      key={img._id || idx}
                      onClick={() => setCoverImageIndex(idx)}
                      className={`relative w-16 h-16 rounded-[12px] overflow-hidden border-2 transition-all ${
                        isCover ? 'border-[#ff0457] ring-2 ring-[#ff0457]/25' : 'border-white opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      {isCover && (
                        <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#ff0457] text-white flex items-center justify-center shadow">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upload new images */}
          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
              {editingId ? 'Append Additional Photos (up to 5)' : 'Artwork Photos (up to 5) *'}
            </label>
            <label className="flex items-center justify-center gap-2.5 w-full py-4 px-4 rounded-[16px] border-2 border-dashed border-[#d9d8e0] bg-[#f8f7fb] hover:border-[#ff0457] hover:bg-[#ffe5ee]/40 transition-colors cursor-pointer">
              <Upload className="w-4 h-4 text-[#ff0457]" />
              <span className="text-[13px] font-semibold text-[#111827]">
                {imageFiles.length > 0
                  ? `${imageFiles.length} file${imageFiles.length > 1 ? 's' : ''} ready to upload`
                  : 'Choose JPG / PNG artwork images'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#f2f1f6] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="accent-[#ff0457] w-4 h-4 rounded"
              />
              <span className="text-[13px] font-semibold text-[#111827]">Published publicly</span>
            </label>

            <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#ffe5ee] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                className="accent-[#ff0457] w-4 h-4 rounded"
              />
              <span className="text-[13px] font-semibold text-[#ff0155]">Feature in studio highlights</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#f0eff4]">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="pink" loading={saving}>
              {editingId ? 'Save Changes' : 'Publish Artwork'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingArtwork)}
        onClose={() => !deleting && setDeletingArtwork(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Artwork?"
        message={`"${deletingArtwork?.title}" and its stored images will be permanently removed from your showcase.`}
        confirmText="Delete Artwork"
        loading={deleting}
      />
    </div>
  );
};

export default AdminArtworks;
