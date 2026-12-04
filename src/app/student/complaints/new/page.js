'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, AlertCircle, Bell, Plus, ArrowLeft, User } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import PageHeader from '@/components/PageHeader';

const navItems = [
  { href: '/student/dashboard', label: 'Dashboard', icon: FileText },
  { href: '/student/complaints', label: 'My Complaints', icon: AlertCircle },
  { href: '/student/complaints/new', label: 'New Complaint', icon: Plus },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
  { href: '/student/profile', label: 'My Profile', icon: User },
];

export default function NewComplaint() {
  const router = useRouter();
  const [hostels, setHostels] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    hostelId: '',
    roomNumber: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [photoFiles, setPhotoFiles] = useState([]);

  useEffect(() => {
    // Pre-fill hostel and room from the student's profile
    async function prefill() {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (res.ok && data.user) {
        setFormData((prev) => ({
          ...prev,
          hostelId: data.user.hostel?._id || '',
          roomNumber: data.user.roomNumber || '',
        }));
      }
    }

    async function loadHostels() {
      const res = await fetch('/api/hostels/public');
      const data = await res.json();
      if (res.ok) setHostels(data.hostels || []);
    }

    prefill();
    loadHostels();
  }, []);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!formData.category) { setError('Please select a category'); return; }
    if (!formData.hostelId) { setError('Please select your hostel'); return; }

    setLoading(true);
    try {
      let photos = [];
      if (photoFiles.length > 0) {
        const uploadData = new FormData();
        photoFiles.forEach((file) => uploadData.append('files', file));
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) {
          setError(uploadJson.error || 'Photo upload failed');
          setLoading(false);
          return;
        }
        photos = uploadJson.urls;
      }

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, photos }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to submit complaint');
        return;
      }

      // Go to the detail page of the newly created complaint
      router.push(`/student/complaints/${data.complaint._id}`);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="student">
      <PageHeader title="Submit New Complaint" subtitle="Describe the maintenance issue in your room">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </PageHeader>

      <div className="max-w-2xl">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Complaint Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Ceiling fan not working in room"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
              >
                <option value="">Select a category</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Carpentry">Carpentry</option>
                <option value="Masonry">Masonry</option>
                <option value="Appliance">Appliance</option>
                <option value="Cleaning">Cleaning</option>
                <option value="General Maintenance">General Maintenance</option>
              </select>
            </div>

            {/* Hostel */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Hostel *</label>
              <select
                name="hostelId"
                value={formData.hostelId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
              >
                <option value="">Select hostel</option>
                {hostels.map((h) => (
                  <option key={h._id} value={h._id}>{h.name}</option>
                ))}
              </select>
            </div>

            {/* Room number */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Room Number *</label>
              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                placeholder="e.g., 204"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the problem in detail. Include when it started, how severe it is, etc."
                required
                rows={5}
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Complaint Photos</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setPhotoFiles(Array.from(e.target.files || []).slice(0, 5))}
                className="w-full text-sm text-black file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:bg-indigo-50 file:text-indigo-700"
              />
              <p className="text-xs text-gray-400">Up to 5 images, 5 MB each</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white font-semibold text-sm transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#5038FF' }}
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
