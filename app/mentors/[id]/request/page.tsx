'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader, Send } from 'lucide-react';

export default function MentorRequestPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/mentorship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mentorId: params.id,
          message: message,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send mentorship request');
      }

      setSuccess('Mentorship request sent successfully!');
      setMessage('');
      setTimeout(() => router.push('/mentors'), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/mentors" className="inline-flex items-center text-upepo-blue hover:text-upepo-teal mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Mentors
        </Link>

        <div className="max-w-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-darkGray mb-2">Request Mentorship</h1>
          <p className="text-gray-600 mb-8">
            Send a request to this mentor to start your mentorship journey
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md border border-gray-200 p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 font-medium">{success}</p>
              </div>
            )}

            {/* Message */}
            <div className="mb-6">
              <label htmlFor="message" className="block text-sm font-semibold text-darkGray mb-2">
                Your Message (Optional)
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Introduce yourself and tell the mentor why you'd like to work with them. What are your goals? What would you like to learn?"
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue resize-none"
              />
              <p className="text-gray-500 text-sm mt-1">The mentor will see this message when they review your request</p>
            </div>

            {/* Terms */}
            <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                By requesting mentorship, you agree to:
              </p>
              <ul className="text-sm text-blue-900 space-y-1 mt-2 ml-4 list-disc">
                <li>Maintain a professional and respectful relationship</li>
                <li>Be responsive and actively engaged in the mentorship</li>
                <li>Follow the mentor's guidelines and availability</li>
                <li>Share feedback to help improve the mentorship program</li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 transition font-semibold flex items-center justify-center gap-2"
              >
                {loading && <Loader className="w-5 h-5 animate-spin" />}
                {loading ? 'Sending Request...' : 'Send Request'}
              </button>
              <Link
                href="/mentors"
                className="px-6 py-3 border border-gray-300 text-darkGray rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </Link>
            </div>
          </form>

          {/* Info Box */}
          <div className="mt-8 bg-orange-50 border border-orange-200 rounded-lg p-6">
            <p className="text-darkGray font-semibold mb-2">What happens next?</p>
            <ul className="text-gray-700 space-y-2 text-sm">
              <li>✓ The mentor will review your request</li>
              <li>✓ They'll send you a message confirming the mentorship</li>
              <li>✓ You'll be able to schedule meetings and share progress</li>
              <li>✓ Your mentorship journey begins</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
