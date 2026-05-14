'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Users, Search, Mail, Calendar } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  image?: string;
}

export default function UsersPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Placeholder for fetching users from API
    // Once database is connected, fetch real user data
    // fetchUsers();
    setLoading(false);
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-darkGray mb-2">Users</h1>
          <p className="text-gray-600">Browse and connect with members of the Upepo Teams community</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 bg-white rounded-lg shadow-md border border-gray-200 p-4">
          <div className="flex items-center">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-gray-700"
            />
          </div>
        </div>

        {/* Users Count */}
        {!loading && (
          <div className="mb-6">
            <p className="text-gray-600">
              Showing <span className="font-semibold">{filteredUsers.length}</span> user{filteredUsers.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Users List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-gray-600">Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Users className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-600 text-lg">No users found</p>
            <p className="text-gray-500 text-sm mt-2">
              {searchTerm
                ? 'Try adjusting your search criteria'
                : 'Users will appear here once they join the platform'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <Link key={user.id} href={`/users/${user.id}`}>
                <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg hover:border-upepo-blue transition cursor-pointer h-full">
                  {/* Avatar Placeholder */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-upepo-blue to-upepo-teal flex items-center justify-center mb-4">
                    {user.image ? (
                      <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-xl">
                        {user.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* User Info */}
                  <h3 className="text-lg font-bold text-darkGray mb-1">{user.name}</h3>

                  {/* Email */}
                  <div className="flex items-center text-gray-600 text-sm mb-3">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="truncate">{user.email}</span>
                  </div>

                  {/* Joined Date */}
                  <div className="flex items-center text-gray-500 text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* View Profile Button */}
                  <button className="mt-4 w-full px-4 py-2 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 transition text-sm font-medium">
                    View Profile
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-8 bg-orange-50 border border-orange-200 rounded-lg p-6">
          <p className="text-darkGray font-semibold mb-2">User Directory Features</p>
          <p className="text-gray-700 mb-3">
            Once connected to the database, the users page will display real user profiles with the ability to:
          </p>
          <ul className="text-gray-700 space-y-1">
            <li>• View detailed user profiles and portfolios</li>
            <li>• See user skills and expertise areas</li>
            <li>• Check team memberships and projects</li>
            <li>• Send connection requests or messages</li>
            <li>• Filter users by skills, location, and interests</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
