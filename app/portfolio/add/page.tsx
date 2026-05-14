'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Loader } from 'lucide-react';

const portfolioItemTypes = [
  { value: 'PROJECT', label: 'Project' },
  { value: 'ACHIEVEMENT', label: 'Achievement' },
  { value: 'CERTIFICATION', label: 'Certification' },
  { value: 'PUBLICATION', label: 'Publication' },
  { value: 'AWARD', label: 'Award' },
];

export default function PortfolioBuilderPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'PROJECT',
    url: '',
    imageUrl: '',
    skills: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          type: formData.type,
          url: formData.url || null,
          imageUrl: formData.imageUrl || null,
          skills: formData.skills.split(',').map(skill => skill.trim()).filter(Boolean),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add portfolio item');
      }

      router.push('/portfolio');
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
        <Link href="/portfolio" className="inline-flex items-center text-upepo-blue hover:text-upepo-teal mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Portfolio
        </Link>

        <div className="max-w-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-darkGray mb-2">Add to Your Portfolio</h1>
          <p className="text-gray-600 mb-8">
            Showcase your projects, achievements, and skills
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md border border-gray-200 p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}

            {/* Item Type */}
            <div className="mb-6">
              <label htmlFor="type" className="block text-sm font-semibold text-darkGray mb-3">
                Portfolio Item Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {portfolioItemTypes.map((itemType) => (
                  <label key={itemType.value} className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={itemType.value}
                      checked={formData.type === itemType.value}
                      onChange={handleChange}
                    />
                    <span className="text-sm">{itemType.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-semibold text-darkGray mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Multi-Cloud Deployment Platform"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
            </div>

            {/* Description */}
            <div className="mb-6">
              <label htmlFor="description" className="block text-sm font-semibold text-darkGray mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your project, what you built, the problem you solved, and the impact..."
                required
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue resize-none"
              />
            </div>

            {/* URL */}
            <div className="mb-6">
              <label htmlFor="url" className="block text-sm font-semibold text-darkGray mb-2">
                URL (Optional)
              </label>
              <input
                type="url"
                id="url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                placeholder="https://github.com/yourusername/project or https://your-live-project.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
              <p className="text-gray-500 text-sm mt-1">Link to GitHub repo, live demo, or documentation</p>
            </div>

            {/* Image URL */}
            <div className="mb-6">
              <label htmlFor="imageUrl" className="block text-sm font-semibold text-darkGray mb-2">
                Image URL (Optional)
              </label>
              <input
                type="url"
                id="imageUrl"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/project-screenshot.png"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
              <p className="text-gray-500 text-sm mt-1">Thumbnail or screenshot of your project</p>
            </div>

            {/* Skills */}
            <div className="mb-8">
              <label htmlFor="skills" className="block text-sm font-semibold text-darkGray mb-2">
                Skills Used (Optional)
              </label>
              <input
                type="text"
                id="skills"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, Node.js, PostgreSQL, AWS (comma-separated)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
              <p className="text-gray-500 text-sm mt-1">Technologies and skills used in this item</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 transition font-semibold flex items-center justify-center gap-2"
              >
                {loading && <Loader className="w-5 h-5 animate-spin" />}
                {loading ? 'Adding...' : 'Add to Portfolio'}
              </button>
              <Link
                href="/portfolio"
                className="px-6 py-3 border border-gray-300 text-darkGray rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </Link>
            </div>
          </form>

          {/* Tips Box */}
          <div className="mt-8 bg-orange-50 border border-orange-200 rounded-lg p-6">
            <p className="text-darkGray font-semibold mb-2">Portfolio Tips</p>
            <ul className="text-gray-700 space-y-2 text-sm">
              <li>✓ Include a mix of projects, achievements, and certifications</li>
              <li>✓ Write compelling descriptions that highlight the impact and problems solved</li>
              <li>✓ Link to live demos or GitHub repositories when available</li>
              <li>✓ Include screenshots or images to make items more engaging</li>
              <li>✓ List relevant technologies used in each item</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
