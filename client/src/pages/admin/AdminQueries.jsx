import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  RotateCcw,
  Mail,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDate } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const FILTER_TABS = [
  { key: 'all', label: 'All Inquiries' },
  { key: 'pending', label: 'Pending' },
  { key: 'resolved', label: 'Resolved' },
];

export const AdminQueries = () => {
  const { setPageTitle } = useSettings();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    setPageTitle('Customer Inquiries | Admin');
  }, [setPageTitle]);

  useEffect(() => {
    fetchQueries();
  }, [filterStatus, page]);

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/queries', {
        params: {
          status: filterStatus,
          page,
          limit: 15,
        },
      });
      setQueries(res.data?.data || []);
      setTotalPages(res.data?.meta?.pages || 1);
    } catch (err) {
      toast.error('Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (e, queryId) => {
    e.preventDefault();
    const message = (replyDrafts[queryId] || '').trim();
    if (!message) {
      toast.error('Please write a reply first');
      return;
    }

    setReplyingId(queryId);
    try {
      const res = await api.post(`/queries/${queryId}/reply`, { message });
      toast.success('Reply sent & inquiry marked resolved');
      setReplyDrafts((prev) => ({ ...prev, [queryId]: '' }));
      setQueries((prev) =>
        prev.map((q) => (q._id === queryId ? res.data.data : q))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reply');
    } finally {
      setReplyingId(null);
    }
  };

  const handleToggleStatus = async (q) => {
    const newStatus = q.status === 'resolved' ? 'pending' : 'resolved';
    setUpdatingId(q._id);
    try {
      const res = await api.put(`/queries/${q._id}/status`, {
        status: newStatus,
      });
      toast.success(
        newStatus === 'resolved' ? 'Marked resolved' : 'Reopened inquiry'
      );
      setQueries((prev) =>
        prev.map((item) => (item._id === q._id ? res.data.data : item))
      );
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Pills */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Patron Support</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Customer Queries
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Respond directly to commission questions and general studio inquiries.
          </p>
        </div>

        <div className="inline-flex items-center p-1.5 rounded-full bg-white border border-[#eae9ee] shadow-sm self-start md:self-auto">
          {FILTER_TABS.map((tab) => {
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

      {/* Queries List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-[24px]" />
          ))}
        </div>
      ) : queries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No Customer Inquiries"
          description={
            filterStatus === 'pending'
              ? 'All incoming inquiries have been answered.'
              : 'Questions submitted via your Contact page will appear here.'
          }
        />
      ) : (
        <div className="space-y-4">
          {queries.map((q) => (
            <div
              key={q._id}
              className="bg-white rounded-[24px] border border-[#eae9ee] p-5 sm:p-6 shadow-[0_8px_24px_rgba(0,0,0,0.025)] space-y-4"
            >
              {/* Top Meta */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[17px] font-bold text-[#111827]">
                      {q.subject}
                    </h3>
                    {q.status === 'resolved' ? (
                      <Badge variant="sage" size="sm" dot>
                        Resolved
                      </Badge>
                    ) : (
                      <Badge variant="amber" size="sm" dot>
                        Pending Reply
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6e6e73]">
                    <span className="font-semibold text-[#111827]">{q.name}</span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {q.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDate(q.createdAt, true)}
                    </span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  icon={q.status === 'resolved' ? RotateCcw : CheckCircle2}
                  loading={updatingId === q._id}
                  onClick={() => handleToggleStatus(q)}
                >
                  {q.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                </Button>
              </div>

              {/* Message */}
              <div className="bg-[#f8f7fb] rounded-[18px] p-4 border border-[#eae9ee] text-[14px] text-[#111827] leading-relaxed whitespace-pre-line">
                {q.message}
              </div>

              {/* Existing Replies Thread */}
              {q.replies && q.replies.length > 0 && (
                <div className="space-y-2.5 pl-4 border-l-2 border-[#ffc2d7]">
                  {q.replies.map((rep, idx) => (
                    <div
                      key={rep._id || idx}
                      className="bg-[#ffe5ee]/55 rounded-[16px] p-3.5 text-[13px] text-[#111827]"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#ff0155] mb-1">
                        <span>Artist Response</span>
                        <span className="text-[#8e8e93] font-medium">
                          {formatDate(rep.sentAt, true)}
                        </span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-line">{rep.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Reply Form */}
              <form
                onSubmit={(e) => handleSendReply(e, q._id)}
                className="flex flex-col sm:flex-row gap-2.5 pt-1"
              >
                <input
                  type="text"
                  placeholder="Write an official studio reply..."
                  value={replyDrafts[q._id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [q._id]: e.target.value }))
                  }
                  className="flex-1 h-11 bg-[#f2f1f6] rounded-full px-4 text-[13px] text-[#111827] placeholder-[#8e8e93] border border-transparent focus:border-[#ff0457] focus:bg-white focus:outline-none transition-all"
                />
                <Button
                  type="submit"
                  variant="pink"
                  size="md"
                  icon={Send}
                  loading={replyingId === q._id}
                >
                  Send Reply
                </Button>
              </form>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};

export default AdminQueries;
