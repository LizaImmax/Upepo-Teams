'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BarChart, Users, Settings, Activity } from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  totalTeams: number;
  totalProjects: number;
  activeUsers: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalTeams: 0,
    totalProjects: 0,
    activeUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Placeholder for future admin analytics
    // Once database is connected, fetch real stats
    setStats({
      totalUsers: 0,
      totalTeams: 0,
      totalProjects: 0,
      activeUsers: 0,
    });
    setLoading(false);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-darkGray mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage Upepo Teams platform, users, and content</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users Card */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-darkGray mt-2">{stats.totalUsers}</p>
              </div>
              <Users className="w-12 h-12 text-upepo-blue opacity-20" />
            </div>
          </div>

          {/* Total Teams Card */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Teams</p>
                <p className="text-3xl font-bold text-darkGray mt-2">{stats.totalTeams}</p>
              </div>
              <BarChart className="w-12 h-12 text-upepo-teal opacity-20" />
            </div>
          </div>

          {/* Total Projects Card */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Projects</p>
                <p className="text-3xl font-bold text-darkGray mt-2">{stats.totalProjects}</p>
              </div>
              <Activity className="w-12 h-12 text-energeticOrange opacity-20" />
            </div>
          </div>

          {/* Active Users Card */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Users</p>
                <p className="text-3xl font-bold text-darkGray mt-2">{stats.activeUsers}</p>
              </div>
              <Users className="w-12 h-12 text-trustworthyBlue opacity-20" />
            </div>
          </div>
        </div>

        {/* Admin Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* User Management */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Users className="w-6 h-6 text-upepo-blue mr-3" />
              <h2 className="text-xl font-bold text-darkGray">User Management</h2>
            </div>
            <p className="text-gray-600 mb-4">View and manage all platform users</p>
            <Link
              href="/users"
              className="inline-block px-4 py-2 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 transition"
            >
              View All Users
            </Link>
          </div>

          {/* System Settings */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Settings className="w-6 h-6 text-upepo-teal mr-3" />
              <h2 className="text-xl font-bold text-darkGray">System Settings</h2>
            </div>
            <p className="text-gray-600 mb-4">Configure platform settings and policies</p>
            <button className="px-4 py-2 bg-upepo-teal text-white rounded-lg hover:bg-opacity-90 transition disabled:opacity-50" disabled>
              Coming Soon
            </button>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-darkGray font-semibold mb-2">Admin Features Coming Soon</p>
          <ul className="text-gray-700 space-y-1">
            <li>• User account moderation and verification</li>
            <li>• Team and project approval workflows</li>
            <li>• Content reporting and management</li>
            <li>• Platform analytics and insights</li>
            <li>• System notifications and messaging</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
