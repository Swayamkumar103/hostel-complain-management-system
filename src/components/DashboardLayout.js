'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function DashboardLayout({ children, navItems, requiredRole }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the current logged-in user's info
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();

        if (!res.ok || !data.user) {
          // Not logged in, redirect to login
          router.push('/login');
          return;
        }

        // If a specific role is required, check it
        if (requiredRole && data.user.role !== requiredRole) {
          router.push('/login');
          return;
        }

        setUser(data.user);

        // Also load unread notification count
        const notifRes = await fetch('/api/notifications/unread-count');
        const notifData = await notifRes.json();
        if (notifRes.ok) {
          setUnreadCount(notifData.count);
        }
      } catch (error) {
        console.error('Error loading user:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [router, requiredRole]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F4F6F9' }}>
        <div
          className="w-10 h-10 border-4 border-gray-200 rounded-full animate-spin"
          style={{ borderTopColor: '#5038FF' }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#F4F6F9' }}>
      {/* Sidebar */}
      <Sidebar
        navItems={navItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Navbar */}
        <Navbar
          user={user}
          unreadCount={unreadCount}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
