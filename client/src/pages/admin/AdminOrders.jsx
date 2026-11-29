import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Eye, X, ShoppingBag, ChevronDown } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatPrice, formatDate, getStatusBadgeStyle } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import api from '../../services/api';

const STATUS_OPTIONS = [
  'all',
  'Pending Review',
  'Quoted',
  'Accepted',
  'In Progress',
  'Completed',
  'Shipped',
  'Delivered',
  'Declined',
  'Rejected',
  'Cancelled',
];

export const AdminOrders = () => {
  const { setPageTitle } = useSettings();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');

  useEffect(() => {
    setPageTitle('Manage Custom Orders');
    fetchOrders(1);
  }, [status, setPageTitle]);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        status: status !== 'all' ? status : undefined,
        search: search.trim() ? search.trim() : undefined,
      };
      const res = await api.get('/admin/orders', { params });
      if (res.data?.success) {
        setOrders(res.data.data || []);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrders(1);
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <span className="eyebrow">Order Management</span>
        <h1 className="editorial-serif text-4xl sm:text-5xl text-[#111827] font-normal mt-0.5">
          Custom Art Commissions
        </h1>
        <p className="text-[13px] text-[#6e6e73] mt-1">
          Inspect references, issue quotes, share work-in-progress snapshots, and coordinate shipping.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-[22px] bg-white border border-[#eae9ee] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.03)] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <form
          onSubmit={handleSearch}
          className="flex-1 max-w-md flex items-center gap-2 bg-[#f2f1f6] rounded-full px-4 py-2 border border-transparent focus-within:border-[#ff0457] focus-within:bg-white transition-all"
        >
          <Search className="w-4 h-4 text-[#8e8e93]" />
          <input
            type="text"
            placeholder="Search order #, customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-[13px] text-[#111827] placeholder-[#8e8e93] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                fetchOrders(1);
              }}
              className="text-[#8e8e93] hover:text-[#111827]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-2 justify-end">
          <span className="text-[12px] font-semibold text-[#6e6e73]">Status:</span>
          <div className="relative inline-flex items-center">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="appearance-none bg-[#f2f1f6] hover:bg-[#e8e7ed] rounded-full pl-4 pr-9 py-2 text-[12px] font-semibold text-[#111827] focus:outline-none cursor-pointer"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st === 'all' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6e6e73] absolute right-3 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-[24px] bg-white border border-[#eae9ee] shadow-[0_6px_24px_rgba(0,0,0,0.03)] overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton count={5} className="h-12" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={ShoppingBag}
              title="No commissions found"
              description="No custom orders match your current search or status filter."
              actionText="Reset Filters"
              onAction={() => {
                setStatus('all');
                setSearch('');
              }}
              className="border-0 shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#f8f7fb] text-[11px] uppercase tracking-wider text-[#8e8e93] font-bold border-b border-[#f0eff4]">
                <tr>
                  <th className="py-3.5 px-6">Order ID</th>
                  <th className="py-3.5 px-6">Customer</th>
                  <th className="py-3.5 px-6">Medium &amp; Size</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Quote</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f1f6]">
                {orders.map((ord) => {
                  const style = getStatusBadgeStyle(ord.status);
                  return (
                    <tr key={ord._id} className="hover:bg-[#f8f7fb] transition-colors">
                      <td className="py-4 px-6 font-bold text-[#111827]">{ord.orderNumber}</td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-[#111827]">
                          {ord.customer?.name || 'Customer'}
                        </p>
                        <p className="text-[11px] text-[#8e8e93]">{ord.customer?.email}</p>
                      </td>
                      <td className="py-4 px-6 text-[#3c3c43]">
                        {ord.medium} ({ord.size})
                      </td>
                      <td className="py-4 px-6 text-[#6e6e73]">{formatDate(ord.createdAt)}</td>
                      <td className="py-4 px-6 font-bold text-[#111827]">
                        {ord.quote?.amount ? formatPrice(ord.quote.amount) : '-'}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${style.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Eye}
                          onClick={() => navigate(`/admin/orders/${ord._id}`)}
                        >
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && (
        <Pagination
          currentPage={meta.page}
          totalPages={meta.pages}
          onPageChange={(p) => fetchOrders(p)}
        />
      )}
    </div>
  );
};

export default AdminOrders;
