'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageSquareText,
  Search,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  Trash2,
  X,
  Filter,
  CheckCircle,
  Inbox,
  User,
} from 'lucide-react';
import { FeedbackRecord } from '@/lib/db/types';

export default function FeedbackManagerView() {
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/feedback');
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.feedbacks)) {
        setFeedbacks(json.feedbacks);
      }
    } catch (err) {
      console.error('Failed to load feedbacks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this submission?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/feedback?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (json.status === 'success') {
        setFeedbacks((prev) => prev.filter((f) => f.id !== id));
        if (selectedFeedback?.id === id) {
          setSelectedFeedback(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete feedback:', err);
    } finally {
      setDeletingId(null);
    }
  };

  // Filtered feedbacks
  const filteredFeedbacks = feedbacks.filter((item) => {
    const matchesTopic =
      selectedTopic === 'All' ||
      item.topic.toLowerCase() === selectedTopic.toLowerCase();

    const fullName = `${item.firstName} ${item.lastName}`.toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      fullName.includes(query) ||
      item.email.toLowerCase().includes(query) ||
      (item.phoneNumber && item.phoneNumber.toLowerCase().includes(query)) ||
      item.message.toLowerCase().includes(query) ||
      item.topic.toLowerCase().includes(query);

    return matchesTopic && matchesQuery;
  });

  // Topic badge color helper
  const getTopicBadge = (topic: string) => {
    const lower = (topic || '').toLowerCase();
    if (lower.includes('advertise')) {
      return 'bg-purple-100 text-purple-800 border-purple-200';
    }
    if (lower.includes('complaint')) {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    if (lower.includes('feedback')) {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    }
    return 'bg-neutral-100 text-neutral-800 border-neutral-200';
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString || 'Recently';
    }
  };

  // Stats calculation
  const totalCount = feedbacks.length;
  const feedbackCount = feedbacks.filter((f) => f.topic?.toLowerCase().includes('feedback')).length;
  const advertiseCount = feedbacks.filter((f) => f.topic?.toLowerCase().includes('advertise')).length;
  const complaintCount = feedbacks.filter((f) => f.topic?.toLowerCase().includes('complaint')).length;

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-8 bg-neutral-50 min-h-screen text-neutral-900 font-sans">
      {/* Header Banner */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-800 text-[10px] font-bold uppercase tracking-wider">
                <Inbox className="w-3 h-3 text-neutral-600" /> Reader Communications
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 font-serif mt-1">
              Contact &amp; Feedback Submissions
            </h1>
            <p className="text-neutral-500 text-xs mt-0.5">
              Review and manage reader feedback, advertising enquiries, and contact messages submitted through the website.
            </p>
          </div>

          <button
            onClick={fetchFeedbacks}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-xs font-bold transition-all shadow-2xs cursor-pointer shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Submissions
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Total Submissions</div>
            <div className="text-2xl font-black text-neutral-950 font-serif mt-1">{totalCount}</div>
          </div>
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Feedback</div>
            <div className="text-2xl font-black text-blue-950 font-serif mt-1">{feedbackCount}</div>
          </div>
          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">Advertise With Us</div>
            <div className="text-2xl font-black text-purple-950 font-serif mt-1">{advertiseCount}</div>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Complaints</div>
            <div className="text-2xl font-black text-amber-950 font-serif mt-1">{complaintCount}</div>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Search & Topic Filters */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 bg-neutral-50/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, topic, or message..."
              className="w-full bg-white border border-neutral-300 rounded-xl pl-10 pr-4 py-2 text-xs outline-none focus:border-neutral-950 shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Filter className="w-3.5 h-3.5 text-neutral-500" />
            <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">Topic:</span>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="bg-white border border-neutral-300 text-neutral-900 font-semibold px-3 py-1.5 rounded-xl text-xs outline-none cursor-pointer shadow-2xs"
            >
              <option value="All">All Topics</option>
              <option value="Feedback">Feedback</option>
              <option value="Advertise with us">Advertise with us</option>
              <option value="complaint">Complaint</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Submissions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Submitted Date</th>
                <th className="py-3 px-4 sm:px-6">Name</th>
                <th className="py-3 px-4 sm:px-6">Topic</th>
                <th className="py-3 px-4 sm:px-6">Email</th>
                <th className="py-3 px-4 sm:px-6">Phone Number</th>
                <th className="py-3 px-4 sm:px-6">Message</th>
                <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-neutral-400" />
                    Loading submissions...
                  </td>
                </tr>
              ) : filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <MessageSquareText className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                    No contact submissions found.
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-neutral-50/80 transition-colors group cursor-pointer"
                    onClick={() => setSelectedFeedback(item)}
                  >
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap text-neutral-600 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                        {formatDate(item.createdAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      <div className="font-bold text-neutral-950 font-serif text-sm">
                        {item.firstName} {item.lastName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${getTopicBadge(
                          item.topic
                        )}`}
                      >
                        {item.topic || 'General'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap text-neutral-700 font-medium">
                      <a
                        href={`mailto:${item.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline flex items-center gap-1.5 text-neutral-800"
                      >
                        <Mail className="w-3 h-3 text-neutral-400" />
                        {item.email}
                      </a>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap text-neutral-600">
                      {item.phoneNumber ? (
                        <span className="flex items-center gap-1.5 font-medium">
                          <Phone className="w-3 h-3 text-neutral-400" />
                          {item.phoneNumber}
                        </span>
                      ) : (
                        <span className="text-neutral-400 italic">Not provided</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 max-w-xs truncate text-neutral-700">
                      {item.message}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal Drawer */}
      {selectedFeedback && (
        <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 animate-fade-in font-sans">
            <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold border mb-1.5 ${getTopicBadge(selectedFeedback.topic)}`}>
                  Topic: {selectedFeedback.topic}
                </span>
                <h3 className="text-2xl font-bold text-neutral-950 font-serif">
                  {selectedFeedback.firstName} {selectedFeedback.lastName}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Submitted on {formatDate(selectedFeedback.createdAt)}
                </div>
              </div>
              <button
                onClick={() => setSelectedFeedback(null)}
                className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sender Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-xs">
              <div className="space-y-1">
                <span className="text-neutral-500 font-bold uppercase tracking-wider text-[10px]">Email Address</span>
                <div className="font-semibold text-neutral-900 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  <a href={`mailto:${selectedFeedback.email}`} className="hover:underline">
                    {selectedFeedback.email}
                  </a>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-neutral-500 font-bold uppercase tracking-wider text-[10px]">Phone Number</span>
                <div className="font-semibold text-neutral-900 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" />
                  {selectedFeedback.phoneNumber || <span className="text-neutral-400 italic">Not provided</span>}
                </div>
              </div>
            </div>

            {/* Full Message Body */}
            <div className="space-y-2">
              <span className="text-neutral-500 font-bold uppercase tracking-wider text-[10px]">Message Body</span>
              <div className="bg-neutral-50/60 border border-neutral-200 rounded-xl p-5 text-neutral-900 text-sm leading-relaxed whitespace-pre-wrap font-serif">
                {selectedFeedback.message}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
              <button
                onClick={() => handleDelete(selectedFeedback.id)}
                className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Submission
              </button>

              <div className="flex items-center gap-3">
                <a
                  href={`mailto:${selectedFeedback.email}?subject=Re: Your enquiry regarding ${selectedFeedback.topic}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" /> Reply via Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
