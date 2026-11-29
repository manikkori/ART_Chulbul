import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  MessageSquare,
  Star,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatPrice, formatDate, getStatusBadgeStyle } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Skeleton from '../../components/common/Skeleton';
import api from '../../services/api';

export const AdminDashboard = () => {
  const { setPageTitle, siteName } = useSettings();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageTitle('Admin Studio Dashboard');
    fetchDashboardStats();
  }, [setPageTitle]);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-56 scribble-shimmer rounded-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton count={4} className="h-32 rounded-[24px]" />
        </div>
        <Skeleton className="h-96 rounded-[24px]" />
      </div>
    );
  }

  const ordersByStatus = stats?.ordersByStatus || {};
  const statusKeys = [
    'Pending Review',
    'Quoted',
    'Accepted',
    'In Progress',
    'Completed',
    'Shipped',
    'Delivered',
  ];

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Studio Control Center</span>
          <h1 className="editorial-serif text-4xl sm:text-5xl text-[#111827] font-normal mt-0.5">
            {siteName || "chulbul's art"} Overview
          </h1>
          <p className="text-[13px] text-[#6e6e73] mt-1">
            Real-time pipeline metrics for custom commissions, queries, and curated showcase items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/orders')}>
            Manage Orders
          </Button>
          <Button variant="pink" size="sm" onClick={() => navigate('/admin/artworks')}>
            + Add Artwork
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e93]">
              Accepted Quote Value
            </span>
            <div className="w-9 h-9 rounded-full bg-[#ecfdf5] text-[#047857] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="editorial-serif text-4xl text-[#111827]">
            {formatPrice(stats?.quotedValue || 0)}
          </p>
          <p className="text-[11px] text-[#6e6e73]">Accepted &amp; delivered commissions</p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e93]">
              Weekly Orders
            </span>
            <div className="w-9 h-9 rounded-full bg-[#ffe5ee] text-[#ff0457] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="editorial-serif text-4xl text-[#111827]">
            {stats?.newOrdersThisWeek || 0}
          </p>
          <p className="text-[11px] text-[#6e6e73]">Incoming requests in past 7 days</p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e93]">
              Open Inquiries
            </span>
            <div className="w-9 h-9 rounded-full bg-[#fffbeb] text-[#d97706] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="editorial-serif text-4xl text-[#111827]">
              {stats?.pendingQueries || 0}
            </p>
            {stats?.pendingQueries > 0 && (
              <Link
                to="/admin/queries"
                className="text-[12px] text-[#ff0457] hover:underline font-bold"
              >
                Reply →
              </Link>
            )}
          </div>
          <p className="text-[11px] text-[#6e6e73]">Customer questions awaiting answer</p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e93]">
              Pending Reviews
            </span>
            <div className="w-9 h-9 rounded-full bg-[#f5f3ff] text-[#7c3aed] flex items-center justify-center">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="editorial-serif text-4xl text-[#111827]">
              {stats?.pendingReviews || 0}
            </p>
            {stats?.pendingReviews > 0 && (
              <Link
                to="/admin/reviews"
                className="text-[12px] text-[#ff0457] hover:underline font-bold"
              >
                Moderate →
              </Link>
            )}
          </div>
          <p className="text-[11px] text-[#6e6e73]">Awaiting showcase approval</p>
        </div>
      </div>

      {/* Pipeline Status Strip */}
      <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-4">
        <h3 className="text-[16px] font-bold text-[#111827]">
          Commission Status Pipeline
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {statusKeys.map((status) => {
            const count = ordersByStatus[status] || 0;
            const style = getStatusBadgeStyle(status);
            return (
              <Link
                key={status}
                to={`/admin/orders?status=${encodeURIComponent(status)}`}
                className="rounded-[16px] border border-[#eae9ee] bg-[#f8f7fb] hover:bg-[#ffe5ee]/45 hover:border-[#ff0457]/40 p-3.5 transition-all space-y-1 block"
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                  <span className="text-[11px] font-bold text-[#3c3c43] truncate">
                    {status}
                  </span>
                </div>
                <p className="editorial-serif text-3xl text-[#111827]">{count}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-[24px] bg-white border border-[#eae9ee] shadow-[0_6px_24px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-6 border-b border-[#f0eff4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold text-[#111827]">Recent Custom Orders</h3>
            <p className="text-[12px] text-[#6e6e73]">
              Latest incoming commission requests from collectors
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-[12px] font-bold text-[#ff0457] hover:underline inline-flex items-center gap-1"
          >
            <span>View All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#f8f7fb] text-[11px] uppercase tracking-wider text-[#8e8e93] font-bold border-b border-[#f0eff4]">
              <tr>
                <th className="py-3.5 px-6">Order</th>
                <th className="py-3.5 px-6">Customer</th>
                <th className="py-3.5 px-6">Medium &amp; Size</th>
                <th className="py-3.5 px-6">Date</th>
                <th className="py-3.5 px-6">Quote</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f1f6]">
              {!stats?.recentOrders || stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[13px] text-[#8e8e93]">
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((ord) => {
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
                          onClick={() => navigate(`/admin/orders/${ord._id}`)}
                        >
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
