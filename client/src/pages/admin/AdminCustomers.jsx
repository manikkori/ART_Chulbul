import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Users,
  ShieldBan,
  ShieldCheck,
  ShoppingBag,
  ArrowUpRight,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDate, formatPrice, getStatusBadgeStyle } from '../../utils/formatters';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Skeleton from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export const AdminCustomers = () => {
  const { setPageTitle } = useSettings();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [togglingId, setTogglingId] = useState(null);

  // Customer Orders Modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    setPageTitle('Manage Customers | Admin');
  }, [setPageTitle]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, page]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/customers', {
        params: {
          search: search.trim() || undefined,
          page,
          limit: 12,
        },
      });
      setCustomers(res.data?.data || []);
      setTotalPages(res.data?.meta?.pages || 1);
    } catch (err) {
      toast.error('Failed to load customers directory');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (customer) => {
    setTogglingId(customer._id);
    try {
      const res = await api.patch(`/admin/customers/${customer._id}/toggle-block`);
      toast.success(
        res.data?.data?.isBlocked
          ? `${customer.name} deactivated`
          : `${customer.name} reactivated`
      );
      setCustomers((prev) =>
        prev.map((c) =>
          c._id === customer._id
            ? { ...c, isBlocked: !c.isBlocked }
            : c
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update customer status');
    } finally {
      setTogglingId(null);
    }
  };

  const openOrdersModal = async (customer) => {
    setSelectedCustomer(customer);
    setLoadingOrders(true);
    try {
      const res = await api.get(`/admin/customers/${customer._id}/orders`);
      setCustomerOrders(res.data?.data || []);
    } catch (err) {
      toast.error('Failed to load customer order history');
      setCustomerOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow block mb-1.5">Patron Directory</span>
          <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] tracking-[-0.02em] leading-none">
            Customers
          </h1>
          <p className="text-[14px] text-[#6e6e73] mt-1.5">
            Inspect commission history and manage patron account access.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-[24px] p-4 border border-[#eae9ee] shadow-[0_8px_24px_rgba(0,0,0,0.025)]">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8e8e93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search patron by name or email..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full h-11 bg-[#f2f1f6] rounded-full pl-11 pr-4 text-[13px] font-medium text-[#111827] placeholder-[#8e8e93] border border-transparent focus:border-[#ff0457] focus:bg-white focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Table Card */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-[18px]" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Customers Found"
          description={
            search
              ? `No patron profiles matched "${search}".`
              : 'Registered customer accounts will appear here once collectors sign up.'
          }
        />
      ) : (
        <div className="bg-white rounded-[24px] border border-[#eae9ee] shadow-[0_8px_28px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f8f7fb] border-b border-[#eae9ee]">
                  <th className="py-3.5 px-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8e8e93]">
                    Customer
                  </th>
                  <th className="py-3.5 px-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8e8e93]">
                    Joined
                  </th>
                  <th className="py-3.5 px-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8e8e93]">
                    Commissions
                  </th>
                  <th className="py-3.5 px-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8e8e93]">
                    Status
                  </th>
                  <th className="py-3.5 px-5 text-right text-[11px] font-bold uppercase tracking-[0.06em] text-[#8e8e93]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f1f6]">
                {customers.map((cust) => (
                  <tr
                    key={cust._id}
                    className="hover:bg-[#f8f7fb]/75 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ffe5ee] text-[#ff0155] font-bold text-[14px] flex items-center justify-center shrink-0 overflow-hidden">
                          {cust.avatar?.url ? (
                            <img
                              src={cust.avatar.url}
                              alt={cust.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            cust.name?.[0]?.toUpperCase() || 'C'
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-[#111827] truncate">
                            {cust.name}
                          </p>
                          <p className="text-[12px] text-[#6e6e73] flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3 shrink-0" />
                            {cust.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 text-[13px] font-medium text-[#6e6e73] whitespace-nowrap">
                      {formatDate(cust.createdAt)}
                    </td>

                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => openOrdersModal(cust)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f2f1f6] hover:bg-[#ffe5ee] text-[#111827] hover:text-[#ff0155] text-[12px] font-bold transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {cust.orderCount ?? 0} order{cust.orderCount === 1 ? '' : 's'}
                      </button>
                    </td>

                    <td className="py-4 px-5">
                      {cust.isBlocked ? (
                        <Badge variant="rose" size="sm" dot>
                          Blocked
                        </Badge>
                      ) : (
                        <Badge variant="sage" size="sm" dot>
                          Active
                        </Badge>
                      )}
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openOrdersModal(cust)}
                        >
                          History
                        </Button>
                        <Button
                          variant={cust.isBlocked ? 'secondary' : 'outline'}
                          size="sm"
                          icon={cust.isBlocked ? ShieldCheck : ShieldBan}
                          loading={togglingId === cust._id}
                          onClick={() => handleToggleBlock(cust)}
                        >
                          {cust.isBlocked ? 'Unblock' : 'Block'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {/* Customer Orders History Modal */}
      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer ? `${selectedCustomer.name}'s Commissions` : 'Commission History'}
        subtitle={selectedCustomer?.email}
        maxWidth="max-w-xl"
      >
        {loadingOrders ? (
          <div className="space-y-2.5">
            <Skeleton className="h-16 rounded-[14px]" />
            <Skeleton className="h-16 rounded-[14px]" />
          </div>
        ) : customerOrders.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-[#6e6e73]">
            This customer hasn&apos;t placed any custom art orders yet.
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {customerOrders.map((ord) => {
              const badgeStyle = getStatusBadgeStyle(ord.status);
              return (
                <Link
                  key={ord._id}
                  to={`/admin/orders/${ord._id}`}
                  onClick={() => setSelectedCustomer(null)}
                  className="flex items-center justify-between gap-3 p-4 rounded-[18px] bg-[#f8f7fb] hover:bg-[#ffe5ee]/50 border border-[#eae9ee] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[13px] font-bold text-[#111827]">
                        #{ord.orderNumber || ord._id.slice(-6)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeStyle.bg}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`} />
                        {badgeStyle.label}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#6e6e73] truncate">
                      {ord.category?.name || 'Custom Art'} · {formatDate(ord.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[14px] font-bold text-[#111827] tabular-nums">
                      {ord.quote?.amount ? formatPrice(ord.quote.amount) : 'Quote Pending'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#ff0457]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminCustomers;
