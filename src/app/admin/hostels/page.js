'use client';

import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Building2, FileText,
  UserCheck, Plus, Edit2, Trash2, Home, BarChart3
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/hostels', label: 'Manage Hostels', icon: Building2 },
  { href: '/admin/complaints', label: 'All Complaints', icon: FileText },
  { href: '/admin/approvals', label: 'Pending Approvals', icon: UserCheck },
  { href: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
];

export default function AdminHostelsPage() {
  const [hostels, setHostels] = useState([]);
  const [wardens, setWardens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    type: 'Boys',
    totalRooms: 100,
    address: '',
    description: '',
    wardenId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [hostelsRes, wardensRes] = await Promise.all([
        fetch('/api/admin/hostels'),
        fetch('/api/admin/users?role=warden&approvalStatus=approved'),
      ]);
      const hostelsData = await hostelsRes.json();
      const wardensData = await wardensRes.json();
      if (hostelsRes.ok) setHostels(hostelsData.hostels || []);
      if (wardensRes.ok) setWardens(wardensData.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingHostel(null);
    setFormData({
      name: '',
      type: 'Boys',
      totalRooms: 100,
      address: '',
      description: '',
      wardenId: '',
    });
    setError('');
    setModalOpen(true);
  }

  function openEditModal(h) {
    setEditingHostel(h);
    setFormData({
      name: h.name,
      type: h.type,
      totalRooms: h.totalRooms || 0,
      address: h.address || '',
      description: h.description || '',
      wardenId: h.warden?._id || '',
    });
    setError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const url = editingHostel
        ? `/api/admin/hostels/${editingHostel._id}`
        : '/api/admin/hostels';
      const method = editingHostel ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        setModalOpen(false);
        loadData();
      } else {
        setError(data.error || 'Failed to save hostel.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this hostel?')) return;
    try {
      const res = await fetch(`/api/admin/hostels/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHostels(hostels.filter((h) => h._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <DashboardLayout navItems={navItems} requiredRole="admin">
      <PageHeader
        title="Manage Hostels"
        subtitle="Configure hostels, block details, and warden assignments"
      >
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#5038FF' }}
        >
          <Plus size={16} />
          Add Hostel
        </button>
      </PageHeader>

      {loading ? (
        <LoadingSpinner text="Loading hostels..." />
      ) : hostels.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          <Building2 size={40} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-base font-semibold text-gray-900 mb-1">No hostels added yet</h3>
          <p className="text-sm text-gray-500 mb-4">Get started by creating your first hostel record.</p>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl text-white text-sm font-medium"
            style={{ backgroundColor: '#5038FF' }}
          >
            Create First Hostel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hostels.map((hostel) => (
            <div
              key={hostel._id}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{hostel.name}</h3>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1 bg-indigo-50 text-indigo-700">
                      {hostel.type} Hostel
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(hostel)}
                      className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(hostel._id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mb-4 line-clamp-2">
                  {hostel.description || 'No description provided.'}
                </p>

                <div className="space-y-2 text-sm text-gray-600 border-t border-gray-50 pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-xs">Total Rooms:</span>
                    <span className="font-semibold text-gray-800 text-xs">{hostel.totalRooms || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-xs">Address:</span>
                    <span className="text-gray-700 text-xs truncate max-w-[150px]">{hostel.address || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-xs">Assigned Warden:</span>
                    <span className="text-xs font-medium text-indigo-700">
                      {hostel.warden?.name ? hostel.warden.name : 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Create / Edit */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHostel ? 'Edit Hostel' : 'Add New Hostel'}
      >
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Hostel Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Block A - Tagore Hostel"
              className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="Boys">Boys</option>
                <option value="Girls">Girls</option>
                <option value="Co-ed">Co-ed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Total Rooms</label>
              <input
                type="number"
                min="1"
                value={formData.totalRooms}
                onChange={(e) => setFormData({ ...formData, totalRooms: Number(e.target.value) })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Assign Warden</label>
            <select
              value={formData.wardenId}
              onChange={(e) => setFormData({ ...formData, wardenId: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="">-- No Warden Assigned --</option>
              {wardens.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name} ({w.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Location / Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. North Campus, Sector 4"
              className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description or facilities..."
              className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#5038FF' }}
            >
              {submitting ? 'Saving...' : editingHostel ? 'Update Hostel' : 'Create Hostel'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
