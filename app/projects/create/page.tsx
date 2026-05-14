'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader } from 'lucide-react';

const projectTypes = [
  { value: 'COMMUNITY_PROPOSED', label: 'Community Proposed', description: 'Project idea from the community' },
  { value: 'COMPANY_SPONSORED', label: 'Company Sponsored', description: 'Real-world project from a company' },
  { value: 'OPEN_SOURCE', label: 'Open Source', description: 'Contribute to an open-source project' },
  { value: 'SOCIAL_IMPACT', label: 'Social Impact', description: 'Project that helps society' },
];

const difficultyLevels = [
  { value: 'BEGINNER', label: 'Beginner', description: 'Great for learning basics' },
  { value: 'INTERMEDIATE', label: 'Intermediate', description: 'Moderate challenge' },
  { value: 'ADVANCED', label: 'Advanced', description: 'For experienced developers' },
];

export default function CreateProjectPage() {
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
      const response = await fetch('/api/projects', {
        method: 'POST',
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
        throw new Error(data.error || 'Failed to create project');
      }

      const data = await response.json();
      router.push('/projects');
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
        <Link href="/projects" className="inline-flex items-center text-upepo-blue hover:text-upepo-teal mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Projects
        </Link>

        <div className="max-w-2xl">
          {/* Header */}
          <h1 className="text-4xl font-bold text-darkGray mb-2">Create a Project</h1>
          <p className="text-gray-600 mb-8">
            Share a project idea or propose a real-world project for teams to work on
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
                placeholder="e.g., AI-Powered Code Review Assistant"
                required
                minLength={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
              <p className="text-gray-500 text-sm mt-1">Minimum 5 characters</p>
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
                placeholder="Describe the project, its goals, and what teams will build..."
                required
                minLength={20}
                rows={5}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue resize-none"
              />
              <p className="text-gray-500 text-sm mt-1">Minimum 20 characters</p>
            </div>

            {/* Project Type */}
            <div className="mb-6">
              <label htmlFor="type" className="block text-sm font-semibold text-darkGray mb-3">
                Project Type <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {projectTypes.map((pType) => (
                  <label key={pType.value} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={pType.value}
                      checked={formData.type === pType.value}
                      onChange={handleChange}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-medium text-darkGray">{pType.label}</div>
                      <div className="text-sm text-gray-600">{pType.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Difficulty Level */}
            <div className="mb-6">
              <label htmlFor="difficulty" className="block text-sm font-semibold text-darkGray mb-3">
                Difficulty Level <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {difficultyLevels.map((level) => (
                  <label key={level.value} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="difficulty"
                      value={level.value}
                      checked={formData.difficulty === level.value}
                      onChange={handleChange}
                      className="mt-1"
                    />
                    <div>
                      <div className="font-medium text-darkGray">{level.label}</div>
                      <div className="text-sm text-gray-600">{level.description}</div>
                    </div>
                  </label>
                ))}
              </div>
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
                placeholder="e.g., React, Node.js, PostgreSQL, AWS (comma-separated)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-upepo-blue"
              />
              <p className="text-gray-500 text-sm mt-1">Enter technologies separated by commas</p>
            </div>

            {/* Estimated Duration */}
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
                {loading ? 'Creating Project...' : 'Create Project'}
              </button>
              <Link
                href="/projects"
                className="px-6 py-3 border border-gray-300 text-darkGray rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </Link>
            </div>
          </form>

          {/* Info Box */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <p className="text-darkGray font-semibold mb-2">What happens after you create a project?</p>
            <ul className="text-gray-700 space-y-2 text-sm">
              <li>✓ Your project will be listed in the project marketplace</li>
              <li>✓ Teams can browse and choose to work on your project</li>
              <li>✓ You can provide updates and mentorship throughout the project</li>
              <li>✓ Track team progress and celebrate their achievements</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
