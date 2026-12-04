'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Wrench } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  
  const [hostels, setHostels] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'student',
    hostelId: '',
    roomNumber: '',
    specialization: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load hostels for the dropdown
  useEffect(() => {
    async function fetchHostels() {
      try {
        const res = await fetch('/api/hostels/public');
        const data = await res.json();
        if (res.ok) setHostels(data.hostels || []);
      } catch (err) {
        console.error('Could not load hostels');
      }
    }
    fetchHostels();
  }, []);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          role: formData.role,
          hostelId: formData.hostelId || null,
          roomNumber: formData.roomNumber,
          specialization: formData.specialization,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      // If student, they are logged in automatically
      if (formData.role === 'student') {
        router.push('/student/dashboard');
      } else {
        setSuccess(data.message);
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: '#F4F6F9' }}>
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: '#5038FF' }}
          >
            <Wrench size={20} className="text-white" />
          </div>
          <span className="text-2xl font-bold" style={{ color: '#1E1B4B' }}>HostelFix</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Create account</h2>
          <p className="text-gray-500 text-sm mb-6">Join HostelFix to report and track maintenance complaints</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-sm text-green-600">{success}</p>
              <Link href="/login" className="text-sm font-medium text-green-700 underline">Go to Login</Link>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Role selection */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">I am registering as</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="student">Student</option>
                <option value="technician">Technician</option>
                <option value="warden">Warden</option>
              </select>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="w-full px-3.5 py-2.5 rounded-xl text-black border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            {/* Hostel selection (for students and wardens) */}
            {(formData.role === 'student' || formData.role === 'warden') && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Hostel</label>
                <select
                  name="hostelId"
                  value={formData.hostelId}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">Select hostel (optional)</option>
                  {hostels.map((h) => (
                    <option key={h._id} value={h._id}>{h.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Room number (for students) */}
            {formData.role === 'student' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Room Number</label>
                <input
                  type="text"
                  name="roomNumber"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  placeholder="e.g., 204"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            )}

            {/* Specialization (for technicians) */}
            {formData.role === 'technician' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">Specialization *</label>
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">Select your specialization</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Carpentry">Carpentry</option>
                  <option value="Masonry">Masonry</option>
                  <option value="Appliance">Appliance</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="General Maintenance">General Maintenance</option>
                </select>
              </div>
            )}

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Confirm Password *</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border text-black border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl  text-white font-semibold text-sm transition-opacity hover:opacity-90 disabled:opacity-50 mt-2"
              style={{ backgroundColor: '#5038FF' }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="font-medium hover:underline" style={{ color: '#5038FF' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
