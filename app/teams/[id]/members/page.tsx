'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ArrowLeft, Users, Mail, Trash2, Plus } from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'LEADER' | 'MEMBER';
}

export default function TeamMembersPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviteLoading, setInviteLoading] = useState(false);

  useEffect(() => {
    // Fetch team members
    // Once database connected, fetch real members
    setLoading(false);
  }, [params.id]);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/teams/${params.id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          role: inviteRole,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to invite member');
      }

      setInviteEmail('');
      setInviteRole('MEMBER');
      // Refresh members list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member from the team?')) return;

    try {
      const response = await fetch(`/api/teams/${params.id}/members/${memberId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to remove member');
      
      setMembers(members.filter(m => m.id !== memberId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href={`/teams/${params.id}`} className="inline-flex items-center text-upepo-blue hover:text-upepo-teal mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Team
        </Link>

        <h1 className="text-4xl font-bold text-darkGray mb-2">Manage Team Members</h1>
        <p className="text-gray-600 mb-8">Add, remove, and manage team member roles</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Invite Members Form */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-darkGray mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-upepo-blue" />
              Invite Member
            </h2>

            <form onSubmit={handleInviteMember} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-darkGray mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="member@example.com"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-darkGray mb-2">
                  Role
                </label>
                <select
                  id="role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
                >
                  <option value="MEMBER">Member</option>
                  <option value="LEADER">Co-Leader</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={inviteLoading}
                className="w-full px-4 py-2 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 transition font-semibold"
              >
                {inviteLoading ? 'Sending invite...' : 'Send Invite'}
              </button>
            </form>
          </div>

          {/* Members List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-darkGray mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-upepo-teal" />
                Team Members ({members.length})
              </h2>

              {loading ? (
                <p className="text-gray-600">Loading members...</p>
              ) : members.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No members yet</p>
                  <p className="text-gray-500 text-sm">Invite members using the form on the left</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
                    >
                      <div>
                        <p className="font-semibold text-darkGray">{member.name}</p>
                        <p className="text-sm text-gray-600 flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {member.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          member.role === 'LEADER'
                            ? 'bg-upepo-blue text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}>
                          {member.role}
                        </span>
                        <button
                          onClick={() => handleRemoveMember(member.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-darkGray font-semibold mb-2">Member Management</p>
          <ul className="text-gray-700 space-y-1 text-sm">
            <li>• Only team leaders can manage members</li>
            <li>• Invited members will receive an email with a link to join</li>
            <li>• Co-leaders have the same permissions as team leaders</li>
            <li>• Removing a member will revoke their access to team projects</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
