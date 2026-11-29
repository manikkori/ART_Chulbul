import React, { useState, useEffect } from 'react';
import {
  Star,
  Check,
  EyeOff,
  Sparkles,
  Trash2,
  Quote,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDate } from '../../utils/formatters';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const REVIEW_FILTERS = [
  { key: 'all', label: 'All Reviews' },
  { key: 'pending', label: 'Pending Approval' },
  { key: 'approved', label: 'Approved' },
];

export const AdminReviews = () => {
  const { setPageTitle } = useSettings();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [updatingId, setUpdatingId] = useState(null);
  const [deletingReview, setDeletingReview] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setPageTitle('Moderate Reviews | Admin');
  }, [setPageTitle]);

  useEffect(() => {
    fetchReviews();
  }, [filterStatus, page]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reviews', {
        params: {
          status: filterStatus,
          page,
          limit: 15,
        },
      });
      setReviews(res.data?.data || []);
      setTotalPages(res.data?.meta?.pages || 1);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateReview = async (review, patch, successMsg) => {
    setUpdatingId(review._id);
    try {
      const res = await api.put(`/reviews/${review._id}`, patch);
      toast.success(successMsg);
      setReviews((prev) =>
        prev.map((r) =>
          r._id === review._id
            ? { ...r, ...res.data.data, customer: r.customer, artwork: r.artwork }
            : r
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingReview) return;
    setDeleting(true);
    try {
      await api.delete(`/reviews/${deletingReview._id}`);
      toast.success('Review deleted');
      setDeletingReview(null);
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Pills */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Patron Testimonials</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Reviews Moderation
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Approve verified buyer reviews and curate homepage showcase quotes.
          </p>
        </div>

        <div className="inline-flex items-center p-1.5 rounded-full bg-white border border-[#eae9ee] shadow-sm self-start md:self-auto">
          {REVIEW_FILTERS.map((tab) => {
            const active = filterStatus === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setPage(1);
                  setFilterStatus(tab.key);
                }}
                className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                  active
                    ? 'bg-[#ff0457] text-white shadow-[0_4px_12px_rgba(255,4,87,0.28)]'
                    : 'text-[#6e6e73] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-[24px]" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Quote}
          title="No Reviews Found"
          description={
            filterStatus === 'pending'
              ? 'Zero reviews waiting for moderation.'
              : 'Delivered commission testimonials submitted by patrons will appear here.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white rounded-[24px] border border-[#eae9ee] p-5 sm:p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                {/* Stars & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? 'fill-[#ff0457] text-[#ff0457]'
                            : 'text-[#d4d3dc]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-[12px] font-bold text-[#111827]">
                      {rev.rating}.0
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {rev.isApproved ? (
                      <Badge variant="sage" size="sm" dot>
                        Approved
                      </Badge>
                    ) : (
                      <Badge variant="amber" size="sm" dot>
                        Pending
                      </Badge>
                    )}
                    {rev.showOnHome && (
                      <Badge variant="pink" size="sm">
                        <Sparkles className="w-3 h-3" /> Homepage
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Comment & optional photo */}
                <div className="flex gap-4 items-start">
                  {rev.photo?.url && (
                    <img
                      src={rev.photo.url}
                      alt="Patron upload"
                      className="w-16 h-16 rounded-[14px] object-cover border border-[#eae9ee] shrink-0"
                    />
                  )}
                  <p className="text-[14px] text-[#111827] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                {/* Author & Artwork context */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6e6e73]">
                  <div>
                    <span className="font-bold text-[#111827]">
                      {rev.customer?.name || 'Patron'}
                    </span>
                    {rev.customer?.email && (
                      <span className="ml-1.5 text-[#8e8e93]">
                        ({rev.customer.email})
                      </span>
                    )}
                  </div>
                  <span>{formatDate(rev.createdAt)}</span>
                </div>

                {rev.artwork?.title && (
                  <div className="inline-block px-3 py-1 rounded-full bg-[#f8f7fb] border border-[#eae9ee] text-[11px] font-semibold text-[#111827]">
                    Artwork: {rev.artwork.title}
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div className="pt-3.5 border-t border-[#f2f1f6] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={rev.isApproved ? 'outline' : 'pink'}
                    size="sm"
                    icon={rev.isApproved ? EyeOff : Check}
                    loading={updatingId === rev._id}
                    onClick={() =>
                      handleUpdateReview(
                        rev,
                        { isApproved: !rev.isApproved },
                        rev.isApproved ? 'Review hidden from public' : 'Review approved'
                      )
                    }
                  >
                    {rev.isApproved ? 'Unpublish' : 'Approve'}
                  </Button>

                  <Button
                    variant={rev.showOnHome ? 'secondary' : 'outline'}
                    size="sm"
                    icon={Sparkles}
                    loading={updatingId === rev._id}
                    onClick={() =>
                      handleUpdateReview(
                        rev,
                        { showOnHome: !rev.showOnHome },
                        rev.showOnHome
                          ? 'Removed from homepage showcase'
                          : 'Featured on homepage'
                      )
                    }
                  >
                    {rev.showOnHome ? 'On Home' : 'Feature on Home'}
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => setDeletingReview(rev)}
                  className="w-8 h-8 rounded-full bg-[#fff1f2] text-[#e11d48] hover:bg-[#e11d48] hover:text-white flex items-center justify-center transition-colors"
                  title="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingReview)}
        onClose={() => !deleting && setDeletingReview(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Review?"
        message="This customer review will be permanently removed."
        confirmText="Delete Review"
        loading={deleting}
      />
    </div>
  );
};

export default AdminReviews;
