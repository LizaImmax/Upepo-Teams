'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader } from 'lucide-react';

const projectTypes = [
  { value: 'COMMUNITY_PROPOSED', label: 'Community Proposed' },
  { value: 'COMPANY_SPONSORED', label: 'Company Sponsored' },
  { value: 'OPEN_SOURCE', label: 'Open Source' },
  { value: 'SOCIAL_IMPACT', label: 'Social Impact' },
];

const difficultyLevels = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];

export default function EditProjectPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'COMMUNITY_PROPOSED',
    difficulty: 'INTERMEDIATE',
    techStack: '',
    estimatedWeeks: '10',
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
      const response = await fetch(`/api/projects/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          type: formData.type,
          difficulty: formData.difficulty,
          techStack: formData.techStack.split(',').map(tech => tech.trim()).filter(Boolean),
          estimatedWeeks: parseInt(formData.estimatedWeeks),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update project');
      }

      router.push(`/projects/${params.id}`);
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
        <Link href={`/projects/${params.id}`} className="inline-flex items-center text-upepo-blue hover:text-upepo-teal mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Project
        </Link>

        <div className="max-w-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-darkGray mb-2">Edit Project</h1>
          <p className="text-gray-600 mb-8">
            Update your project information
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md border border-gray-200 p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}

            {/* Project Title */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-semibold text-darkGray mb-2">
                Project Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Project title"
                required
                minLength={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
            </div>

            {/* Project Description */}
            <div className="mb-6">
              <label htmlFor="description" className="block text-sm font-semibold text-darkGray mb-2">
                Project Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Project description"
                required
                minLength={20}
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue resize-none"
              />
            </div>

            {/* Project Type */}
            <div className="mb-6">
              <label htmlFor="type" className="block text-sm font-semibold text-darkGray mb-2">
                Project Type
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              >
                {projectTypes.map((pType) => (
                  <option key={pType.value} value={pType.value}>
                    {pType.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div className="mb-6">
              <label htmlFor="difficulty" className="block text-sm font-semibold text-darkGray mb-2">
                Difficulty Level
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              >
                {difficultyLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tech Stack */}
            <div className="mb-6">
              <label htmlFor="techStack" className="block text-sm font-semibold text-darkGray mb-2">
                Tech Stack
              </label>
              <input
                type="text"
                id="techStack"
                name="techStack"
                value={formData.techStack}
                onChange={handleChange}
                placeholder="Technologies (comma-separated)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
            </div>

            {/* Estimated Weeks */}
            <div className="mb-8">
              <label htmlFor="estimatedWeeks" className="block text-sm font-semibold text-darkGray mb-2">
                Estimated Duration (weeks)
              </label>
              <select
                id="estimatedWeeks"
                name="estimatedWeeks"
                value={formData.estimatedWeeks}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              >
                <option value="4">4 weeks</option>
                <option value="6">6 weeks</option>
                <option value="8">8 weeks</option>
                <option value="10">10 weeks</option>
                <option value="12">12 weeks</option>
                <option value="16">16 weeks</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-upepo-blue text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 transition font-semibold flex items-center justify-center gap-2"
              >
                {loading && <Loader className="w-5 h-5 animate-spin" />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <Link
                href={`/projects/${params.id}`}
                className="px-6 py-3 border border-gray-300 text-darkGray rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
