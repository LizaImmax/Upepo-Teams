'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, Users, MessageSquare, Calendar, Mail } from 'lucide-react';

interface Mentor {
  id: string;
  name: string;
  email: string;
  title: string;
  expertise: string[];
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED';
  startDate?: string;
}

export default function MyMentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'pending' | 'completed'>('all');

  useEffect(() => {
    // Fetch mentorship relationships
    // Once database connected, fetch real data
    setLoading(false);
  }, []);

  const filteredMentors = filter === 'all'
    ? mentors
    : mentors.filter(m => m.status.toLowerCase() === filter);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-darkGray mb-2">My Mentors</h1>
          <p className="text-gray-600">Track your mentorship relationships and progress</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8">
          {['all', 'active', 'pending', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab as any)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === tab
                  ? 'bg-upepo-blue text-white'
                  : 'bg-white text-darkGray border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Mentors List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-gray-600">Loading mentors...</p>
          </div>
        ) : filteredMentors.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
            <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">
              {filter === 'all'
                ? "You don't have any mentors yet"
                : `No ${filter} mentorships`}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              {filter === 'all'
                ? 'Browse mentors and send a mentorship request to get started'
                : 'Check other categories for mentorship relationships'}
            </p>
            <Link
              href="/mentors"
              className="inline-block px-6 py-2 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 transition"
            >
              Browse Mentors
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMentors.map((mentor) => (
              <div
                key={mentor.id}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition"
              >
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-darkGray">{mentor.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    mentor.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : mentor.status === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {mentor.status}
                  </span>
                </div>

                {/* Mentor Info */}
                <p className="text-sm text-gray-600 mb-3">{mentor.title}</p>

                {/* Expertise */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Expertise</p>
                  <div className="flex flex-wrap gap-1">
                    {mentor.expertise.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-upepo-blue/10 text-upepo-blue rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="mb-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <a href={`mailto:${mentor.email}`} className="hover:text-upepo-blue">
                      {mentor.email}
                    </a>
                  </div>
                  {mentor.startDate && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>Started {new Date(mentor.startDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <button className="flex-1 px-3 py-2 bg-upepo-blue/10 text-upepo-blue rounded-lg hover:bg-upepo-blue/20 transition text-sm font-medium flex items-center justify-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    Message
                  </button>
                  <Link
                    href={`/mentors/${mentor.id}`}
                    className="flex-1 px-3 py-2 border border-upepo-blue text-upepo-blue rounded-lg hover:bg-blue-50 transition text-sm font-medium"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-darkGray font-semibold mb-2">Mentorship Benefits</p>
          <ul className="text-gray-700 space-y-1 text-sm">
            <li>✓ Get personalized guidance from experienced professionals</li>
            <li>✓ Learn industry best practices and avoid common pitfalls</li>
            <li>✓ Build professional relationships and expand your network</li>
            <li>✓ Accelerate your learning and career development</li>
            <li>✓ Get feedback on projects and code reviews</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
