import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Layers,
  Image as ImageIcon,
  Upload,
  EyeOff,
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

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  startingPrice: '',
  displayOrder: 0,
  isActive: true,
};

export const AdminCategories = () => {
  const { setPageTitle } = useSettings();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_CATEGORY);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setPageTitle('Manage Categories | Admin');
    fetchCategories();
  }, [setPageTitle]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories?all=true');
      setCategories(res.data?.data || []);
    } catch (err) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      ...EMPTY_CATEGORY,
      displayOrder: categories.length + 1,
    });
    setImageFile(null);
    setPreviewUrl('');
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingId(cat._id);
    setFormData({
      name: cat.name || '',
      description: cat.description || '',
      startingPrice: cat.startingPrice ?? 0,
      displayOrder: cat.displayOrder ?? 0,
      isActive: cat.isActive !== false,
    });
    setImageFile(null);
    setPreviewUrl(cat.image?.url || '');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Category name is required');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', formData.name.trim());
      fd.append('description', formData.description.trim());
      fd.append('startingPrice', Number(formData.startingPrice) || 0);
      fd.append('displayOrder', Number(formData.displayOrder) || 0);
      fd.append('isActive', String(formData.isActive));
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        await api.put(`/categories/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Category updated');
      } else {
        await api.post('/categories', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Category created');
      }

      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCategory) return;
    setDeleting(true);
    try {
      await api.delete(`/categories/${deletingCategory._id}`);
      toast.success('Category deleted');
      setDeletingCategory(null);
      fetchCategories();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Cannot delete a category that still contains artworks'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Medium Taxonomy</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Categories & Mediums
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Organize commission mediums, display ordering, and starting tier prices.
          </p>
        </div>

        <Button variant="pink" size="md" icon={Plus} onClick={openCreateModal}>
          New Category
        </Button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[260px] rounded-[24px]" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No Categories Yet"
          description="Create your first art medium category so collectors can browse by style."
          actionText="Create Category"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="group bg-white rounded-[24px] border border-[#eae9ee] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between gap-4"
            >
              <div>
                {/* Cover Thumbnail */}
                <div className="relative h-44 rounded-[18px] overflow-hidden bg-[#f8f7fb] mb-4">
                  {cat.image?.url ? (
                    <img
                      src={cat.image.url}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#c2c1c9]">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-bold text-[#111827] shadow-sm">
                      Order #{cat.displayOrder ?? 0}
                    </span>
                    {!cat.isActive && (
                      <Badge variant="dark" size="sm">
                        <EyeOff className="w-3 h-3" /> Hidden
                      </Badge>
                    )}
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-[#111827] hover:bg-[#ff0457] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      title="Edit category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCategory(cat)}
                      className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="text-[17px] font-bold text-[#111827] leading-snug">
                    {cat.name}
                  </h3>
                  <Badge variant="blush" size="sm">
                    From {formatPrice(cat.startingPrice || 0)}
                  </Badge>
                </div>

                <p className="text-[13px] text-[#6e6e73] line-clamp-2 leading-relaxed">
                  {cat.description || 'No description added yet.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[#f2f1f6] flex items-center justify-between text-[12px] font-semibold">
                <span className="text-[#8e8e93]">
                  Slug: <span className="text-[#111827]">/{cat.slug}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f2f1f6] text-[#111827]">
                  {cat.artworkCount ?? 0} artworks
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Create Category'}
        subtitle="Define the art medium, starting tier price, and cover photo."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name"
            required
            placeholder="e.g. Graphite & Charcoal Portraits"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Starting Price (₹)"
              type="number"
              min="0"
              placeholder="1500"
              value={formData.startingPrice}
              onChange={(e) =>
                setFormData({ ...formData, startingPrice: e.target.value })
              }
            />
            <Input
              label="Display Order"
              type="number"
              min="0"
              placeholder="1"
              value={formData.displayOrder}
              onChange={(e) =>
                setFormData({ ...formData, displayOrder: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe paper grades, textures, and ideal commission uses..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-white rounded-[14px] border border-[#e2e2e7] p-3.5 text-[14px] text-[#111827] placeholder-[#a1a1aa] focus:border-[#ff0457] focus:ring-4 focus:ring-[#ff0457]/10 focus:outline-none transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
              Cover Image
            </label>
            <div className="flex items-center gap-3">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-16 h-16 rounded-[14px] object-cover border border-[#eae9ee] shrink-0"
                />
              )}
              <label className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-[14px] border-2 border-dashed border-[#d9d8e0] bg-[#f8f7fb] hover:border-[#ff0457] hover:bg-[#ffe5ee]/40 transition-colors cursor-pointer">
                <Upload className="w-4 h-4 text-[#ff0457]" />
                <span className="text-[13px] font-semibold text-[#111827]">
                  {imageFile ? imageFile.name : 'Upload category cover'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#f2f1f6] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className="accent-[#ff0457] w-4 h-4 rounded"
            />
            <span className="text-[13px] font-semibold text-[#111827]">
              Visible on storefront & commission form
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#f0eff4]">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="pink" loading={saving}>
              {editingId ? 'Save Category' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        onClose={() => !deleting && setDeletingCategory(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Category?"
        message={`Delete "${deletingCategory?.name}"? Categories with linked artworks cannot be removed until reassigned.`}
        confirmText="Delete Category"
        loading={deleting}
      />
    </div>
  );
};

export default AdminCategories;
