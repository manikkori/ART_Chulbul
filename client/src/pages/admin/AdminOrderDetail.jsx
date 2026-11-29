import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Send,
  Truck,
  Paintbrush,
  X,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatPrice, formatDate, getStatusBadgeStyle } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import StatusTimeline from '../../components/common/StatusTimeline';
import { Skeleton } from '../../components/common/Skeleton';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const AdminOrderDetail = () => {
  const { id } = useParams();
  const { setPageTitle } = useSettings();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteDays, setQuoteDays] = useState(7);
  const [quoteNote, setQuoteNote] = useState('');
  const [submittingQuote, setSubmittingQuote] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [submittingReject, setSubmittingReject] = useState(false);

  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressCaption, setProgressCaption] = useState('');
  const [progressFile, setProgressFile] = useState(null);
  const [uploadingProgress, setUploadingProgress] = useState(false);

  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [courierName, setCourierName] = useState('BlueDart Express');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [updatingShipping, setUpdatingShipping] = useState(false);

  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const chatBottomRef = useRef(null);

  const [activeLightboxImg, setActiveLightboxImg] = useState(null);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      if (res.data?.success) {
        const ord = res.data.data;
        setOrder(ord);
        setSelectedStatus(ord.status);
        setAdminNotes(ord.adminNotes || '');
        if (ord.quote?.amount) {
          setQuoteAmount(ord.quote.amount);
          setQuoteDays(ord.quote.estimatedDays || 7);
          setQuoteNote(ord.quote.note || '');
        }
        setPageTitle(`Manage Order ${ord.orderNumber}`);
      }
    } catch (err) {
      toast.error('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/messages/${id}`);
      if (res.data?.success) {
        setMessages(res.data.data || []);
      }
    } catch (err) {
      // Quiet fail during poll
    }
  };

  useEffect(() => {
    fetchOrder();
    fetchMessages();
    const interval = setInterval(fetchMessages, 3500);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendQuote = async (e) => {
    e.preventDefault();
    if (!quoteAmount || Number(quoteAmount) <= 0) {
      toast.error('Please enter a valid price in INR.');
      return;
    }
    setSubmittingQuote(true);
    try {
      const res = await api.post(`/admin/orders/${id}/quote`, {
        amount: quoteAmount,
        estimatedDays: quoteDays,
        note: quoteNote,
      });
      if (res.data?.success) {
        toast.success('Quote dispatched to collector!');
        setQuoteModalOpen(false);
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send quote');
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (selectedStatus === order.status) return;
    setUpdatingStatus(true);
    try {
      const res = await api.put(`/admin/orders/${id}/status`, {
        status: selectedStatus,
        note: statusNote,
      });
      if (res.data?.success) {
        toast.success(`Status updated to ${selectedStatus}`);
        setStatusNote('');
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRejectOrder = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please specify rejection reason.');
      return;
    }
    setSubmittingReject(true);
    try {
      const res = await api.post(`/admin/orders/${id}/reject`, {
        reason: rejectReason,
      });
      if (res.data?.success) {
        toast.success('Order marked as rejected.');
        setRejectModalOpen(false);
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject order');
    } finally {
      setSubmittingReject(false);
    }
  };

  const handleUploadProgress = async (e) => {
    e.preventDefault();
    if (!progressFile) {
      toast.error('Please select a photo to upload');
      return;
    }
    setUploadingProgress(true);
    try {
      const formData = new FormData();
      formData.append('image', progressFile);
      formData.append('caption', progressCaption);

      const res = await api.post(`/admin/orders/${id}/progress`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        toast.success('Progress photo shared with collector!');
        setProgressModalOpen(false);
        setProgressFile(null);
        setProgressCaption('');
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploadingProgress(false);
    }
  };

  const handleUpdateShipping = async (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) {
      toast.error('Please enter tracking number');
      return;
    }
    setUpdatingShipping(true);
    try {
      const res = await api.put(`/admin/orders/${id}/shipping`, {
        courier: courierName,
        trackingNumber,
        trackingUrl,
      });
      if (res.data?.success) {
        toast.success('Order marked as Shipped!');
        setShippingModalOpen(false);
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update shipping');
    } finally {
      setUpdatingShipping(false);
    }
  };

  const handleSaveAdminNotes = async () => {
    setSavingNotes(true);
    try {
      await api.put(`/admin/orders/${id}/notes`, { adminNotes });
      toast.success('Internal notes saved');
    } catch (err) {
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    setChatSending(true);
    try {
      const res = await api.post(`/messages/${id}`, { text: chatText });
      if (res.data?.success) {
        setChatText('');
        setMessages((prev) => [...prev, res.data.data]);
      }
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setChatSending(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 scribble-shimmer rounded-full" />
        <Skeleton className="h-44 rounded-[24px]" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-[24px]" />
          <Skeleton className="h-96 rounded-[24px]" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-[24px] bg-white border border-[#eae9ee] p-10 text-center space-y-4">
        <h2 className="editorial-serif text-3xl text-[#111827]">Order Not Found</h2>
        <p className="text-[13px] text-[#6e6e73]">
          This commission request could not be loaded or may have been removed.
        </p>
        <Button variant="primary" onClick={() => navigate('/admin/orders')}>
          Back to Orders
        </Button>
      </div>
    );
  }

  const badgeStyle = getStatusBadgeStyle(order.status);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-[#e2e2e7] text-[12px] font-semibold text-[#111827] hover:border-[#111827] transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Orders</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="pink" size="sm" onClick={() => setQuoteModalOpen(true)}>
            {order.quote?.amount ? 'Update Quote' : 'Send Quote'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={Paintbrush}
            onClick={() => setProgressModalOpen(true)}
          >
            Upload Progress Photo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Truck}
            onClick={() => setShippingModalOpen(true)}
          >
            Add Tracking
          </Button>
          {['Pending Review', 'Quoted'].includes(order.status) && (
            <Button
              variant="ghost"
              size="sm"
              className="text-[#ef4444] hover:bg-[#fff1f2]"
              onClick={() => setRejectModalOpen(true)}
            >
              Reject
            </Button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 sm:p-8 shadow-[0_6px_24px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="editorial-serif text-3xl sm:text-4xl text-[#111827] font-normal">
              {order.orderNumber}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${badgeStyle.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${badgeStyle.dot}`} />
              {badgeStyle.label}
            </span>
          </div>
          <p className="text-[12px] text-[#6e6e73]">
            Placed {formatDate(order.createdAt, true)} • {order.medium} • {order.size}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#f2f1f6] p-1.5 rounded-full">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#111827] focus:outline-none"
          >
            {[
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
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Button
            variant="primary"
            size="sm"
            loading={updatingStatus}
            disabled={selectedStatus === order.status}
            onClick={handleUpdateStatus}
          >
            Save Status
          </Button>
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-4">
        <h3 className="text-[16px] font-bold text-[#111827]">Order Lifecycle</h3>
        <StatusTimeline currentStatus={order.status} statusHistory={order.statusHistory} />
      </div>

      {/* Details vs Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-4">
            <h3 className="text-[16px] font-bold text-[#111827]">
              Customer Reference Photos ({order.referenceImages?.length || 0})
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {order.referenceImages?.map((img, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-[16px] overflow-hidden bg-[#f8f7fb] border border-[#eae9ee] relative group cursor-zoom-in"
                  onClick={() => setActiveLightboxImg(img.url)}
                >
                  <img
                    src={img.url}
                    alt={`Reference ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <a
                    href={img.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    download
                    className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-[#ff0457] transition-colors flex items-center justify-center"
                    title="Open original"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-3 text-[13px]">
            <h3 className="text-[16px] font-bold text-[#111827] border-b border-[#f2f1f6] pb-2">
              Collector &amp; Delivery Address
            </h3>
            <p>
              <span className="text-[#8e8e93] font-medium">Name:</span>{' '}
              <strong className="text-[#111827]">{order.customer?.name}</strong>
            </p>
            <p>
              <span className="text-[#8e8e93] font-medium">Email:</span>{' '}
              <span className="text-[#111827]">{order.customer?.email}</span>
            </p>
            <p>
              <span className="text-[#8e8e93] font-medium">Phone:</span>{' '}
              <span className="text-[#111827]">{order.addressSnapshot?.phone || '-'}</span>
            </p>
            <div className="pt-2 border-t border-[#f2f1f6]">
              <span className="text-[#8e8e93] text-[11px] font-bold uppercase block">Shipping Address</span>
              <p className="text-[#3c3c43] mt-0.5 leading-relaxed">
                {order.addressSnapshot?.recipientName}, {order.addressSnapshot?.street}, {order.addressSnapshot?.city}, {order.addressSnapshot?.state} - {order.addressSnapshot?.postalCode}
              </p>
            </div>
          </div>

          <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-3 text-[13px]">
            <h3 className="text-[16px] font-bold text-[#111827] border-b border-[#f2f1f6] pb-2">
              Commission Instructions
            </h3>
            <p className="text-[#3c3c43] whitespace-pre-line leading-relaxed">{order.description}</p>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#f2f1f6]">
              <p>
                <span className="text-[#8e8e93] font-medium">Subjects:</span>{' '}
                <strong>{order.preferences?.subjectsCount}</strong>
              </p>
              <p>
                <span className="text-[#8e8e93] font-medium">Background:</span>{' '}
                <strong>{order.preferences?.background}</strong>
              </p>
            </div>
            {order.preferences?.specialInstructions && (
              <div className="pt-2 border-t border-[#f2f1f6]">
                <span className="text-[#8e8e93] text-[11px] font-bold uppercase block">Special Notes</span>
                <p className="text-[#3c3c43] mt-0.5">{order.preferences.specialInstructions}</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {/* Direct Chat */}
          <div className="rounded-[24px] bg-white border border-[#eae9ee] shadow-[0_6px_24px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col h-[520px]">
            <div className="p-4 sm:p-5 border-b border-[#f2f1f6] bg-[#f8f7fb] flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#111827]">
                Order Chat with {order.customer?.name || order.addressSnapshot?.recipientName || 'Customer'}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ffe5ee] text-[#ff0155] text-[10px] font-bold">
                Live
              </span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8f7fb]/40">
              {messages.length === 0 ? (
                <div className="text-center py-16 text-[13px] text-[#8e8e93]">
                  No messages yet.
                </div>
              ) : (
                messages.map((msg) => {
                  const isArtist = msg.sender?.role === 'admin';
                  const senderName = isArtist
                    ? 'You (Artist)'
                    : msg.sender?.name || order.customer?.name || 'Customer';
                  return (
                    <div key={msg._id} className={`flex flex-col ${isArtist ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] text-[#8e8e93] mb-1 px-1">
                        {senderName} • {formatDate(msg.createdAt, true)}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-[18px] px-4 py-2.5 text-[13px] leading-relaxed ${
                          isArtist
                            ? 'bg-[#ff0457] text-white rounded-tr-sm'
                            : 'bg-white text-[#111827] border border-[#eae9ee] rounded-tl-sm shadow-xs'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 border-t border-[#f2f1f6] bg-white flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Reply to customer..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="flex-1 bg-[#f2f1f6] rounded-full px-4 py-2.5 text-[13px] text-[#111827] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#ff0457]/30"
              />
              <Button type="submit" variant="pink" size="sm" loading={chatSending} icon={Send}>
                Send
              </Button>
            </form>
          </div>

          {/* Internal Private Notes */}
          <div className="rounded-[24px] bg-white border border-[#eae9ee] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#111827]">Internal Studio Notes (Private)</h3>
              <Button variant="secondary" size="sm" loading={savingNotes} onClick={handleSaveAdminNotes}>
                Save Notes
              </Button>
            </div>
            <textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Private studio formulas, pigment notes, or courier instructions..."
              className="w-full p-3.5 rounded-[16px] bg-[#f8f7fb] border border-[#e2e2e7] text-[13px] text-[#111827] focus:border-[#ff0457] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {activeLightboxImg && (
        <div
          className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setActiveLightboxImg(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/15 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeLightboxImg}
            alt="Reference preview"
            className="max-w-full max-h-[85vh] object-contain rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Quote Modal */}
      <Modal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        title="Send / Update Quote"
        subtitle={`Set price in INR & timeline for ${order.orderNumber}`}
      >
        <form onSubmit={handleSendQuote} className="space-y-4">
          <Input
            label="Quote Amount (INR ₹)"
            type="number"
            placeholder="e.g. 3499"
            value={quoteAmount}
            onChange={(e) => setQuoteAmount(e.target.value)}
            required
          />
          <Input
            label="Estimated Handcrafting Days"
            type="number"
            placeholder="e.g. 7"
            value={quoteDays}
            onChange={(e) => setQuoteDays(e.target.value)}
            required
          />
          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5 pl-1">
              Note for Customer (Optional)
            </label>
            <textarea
              rows={3}
              value={quoteNote}
              onChange={(e) => setQuoteNote(e.target.value)}
              placeholder="Includes 300 GSM archival paper and UV fixative..."
              className="w-full p-3.5 rounded-[16px] bg-[#f8f7fb] border border-[#e2e2e7] text-[13px] text-[#111827]"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setQuoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="pink" loading={submittingQuote}>
              Dispatch Quote
            </Button>
          </div>
        </form>
      </Modal>

      {/* Progress Photo Modal */}
      <Modal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        title="Share Work-in-Progress Photo"
        subtitle="Displayed live on the customer timeline"
      >
        <form onSubmit={handleUploadProgress} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#111827] mb-1.5">
              Select Progress Image
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setProgressFile(e.target.files[0])}
              className="text-[12px] text-[#3c3c43] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[12px] file:font-semibold file:bg-[#ffe5ee] file:text-[#ff0155] hover:file:bg-[#ffc6da]"
            />
          </div>
          <Input
            label="Caption / Stage Note"
            placeholder="e.g. First watercolor wash & eye highlights done"
            value={progressCaption}
            onChange={(e) => setProgressCaption(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setProgressModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="pink" loading={uploadingProgress}>
              Share Photo
            </Button>
          </div>
        </form>
      </Modal>

      {/* Shipping Modal */}
      <Modal
        isOpen={shippingModalOpen}
        onClose={() => setShippingModalOpen(false)}
        title="Dispatch & Tracking"
        subtitle="Marks commission as Shipped"
      >
        <form onSubmit={handleUpdateShipping} className="space-y-4">
          <Input
            label="Courier Partner"
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
            required
          />
          <Input
            label="Tracking Number (AWB)"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            required
          />
          <Input
            label="Tracking URL (Optional)"
            value={trackingUrl}
            onChange={(e) => setTrackingUrl(e.target.value)}
            placeholder="https://..."
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShippingModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="pink" loading={updatingShipping}>
              Mark Shipped
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Custom Order"
        subtitle="Customer will be notified of this reason"
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Reference photo too blurred or schedule booked..."
            className="w-full p-3.5 rounded-[16px] bg-[#f8f7fb] border border-[#e2e2e7] text-[13px] text-[#111827]"
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={submittingReject} onClick={handleRejectOrder}>
              Confirm Reject
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminOrderDetail;
