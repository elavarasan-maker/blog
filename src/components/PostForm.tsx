import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, Plus, X, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { BlogPost } from '../types.js';

interface PostFormProps {
  postToEdit?: BlogPost | null;
  onSave: (postData: {
    title: string;
    summary: string;
    content: string;
    coverImage: string;
    tags: string[];
  }) => Promise<void>;
  onCancel: () => void;
}

const PRESET_COVERS = [
  {
    name: 'Minimal Workspace',
    url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1000&auto=format&fit=crop&q=80',
  },
  {
    name: 'Cozy Writing Corner',
    url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1000&auto=format&fit=crop&q=80',
  },
  {
    name: 'Aesthetic Coffee Shop',
    url: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=1000&auto=format&fit=crop&q=80',
  },
  {
    name: 'Modern Library',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1000&auto=format&fit=crop&q=80',
  },
  {
    name: 'Forest Landscape',
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&auto=format&fit=crop&q=80',
  },
];

export default function PostForm({ postToEdit, onSave, onCancel }: PostFormProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [customCover, setCustomCover] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize form if editing
  useEffect(() => {
    if (postToEdit) {
      setTitle(postToEdit.title);
      setSummary(postToEdit.summary);
      setContent(postToEdit.content);
      
      const isPreset = PRESET_COVERS.some((p) => p.url === postToEdit.coverImage);
      if (isPreset) {
        setCoverImage(postToEdit.coverImage);
        setCustomCover('');
      } else {
        setCoverImage('');
        setCustomCover(postToEdit.coverImage);
      }
      
      setTags(postToEdit.tags || []);
    } else {
      setTitle('');
      setSummary('');
      setContent('');
      setCoverImage(PRESET_COVERS[0].url);
      setCustomCover('');
      setTags([]);
    }
  }, [postToEdit]);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = tagInput.trim();
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags((prev) => [...prev, cleanTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 5) {
      setError('Title must be at least 5 characters long.');
      return;
    }

    if (content.trim().length < 10) {
      setError('Content must be at least 10 characters long.');
      return;
    }

    setLoading(true);

    try {
      const finalCover = customCover.trim() || coverImage;
      await onSave({
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        coverImage: finalCover,
        tags,
      });
    } catch (err: any) {
      setError(err.message || 'Error saving post');
    } finally {
      setLoading(false);
    }
  };

  const currentCoverUrl = customCover.trim() || coverImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-3xl mx-auto px-4 md:px-0 py-8 text-left"
    >
      {/* Header Back Link */}
      <button
        id="form-cancel-top-btn"
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors text-sm font-medium mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Cancel & Exit</span>
      </button>

      <div className="mb-6">
        <h1 id="form-heading" className="font-serif text-3xl font-bold text-stone-900">
          {postToEdit ? 'Edit Blog Article' : 'Compose New Article'}
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          {postToEdit ? 'Refine your words, add tags, or update your publication imagery' : 'Draft stories, thoughts, or guides to share with our community'}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-start gap-2.5 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-100"
        >
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-500" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Main Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title input */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
            Post Title <span className="text-red-500">*</span>
          </label>
          <input
            id="form-title-input"
            type="text"
            required
            minLength={5}
            placeholder="e.g. 10 Essential Rules for Swiss Minimalist Layouts"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 text-lg font-serif text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
          />
        </div>

        {/* Cover Image Selection */}
        <div className="border border-stone-200 rounded-xl p-5 bg-white shadow-xs">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
            Featured Banner Image
          </label>
          
          {/* Preset Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4">
            {PRESET_COVERS.map((preset) => {
              const isSelected = coverImage === preset.url && !customCover;
              return (
                <button
                  id={`preset-cover-${preset.name.replace(/\s+/g, '-')}`}
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setCoverImage(preset.url);
                    setCustomCover('');
                  }}
                  className={`group relative aspect-video overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-stone-800 scale-102 shadow-md'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={preset.url} alt={preset.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-stone-900/60 p-1 text-[8px] text-white text-center font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {preset.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom Cover URL Input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
              <ImageIcon className="h-4 w-4" />
            </span>
            <input
              id="form-custom-cover-input"
              type="url"
              placeholder="Or paste an Unsplash/Custom image URL..."
              value={customCover}
              onChange={(e) => {
                setCustomCover(e.target.value);
                setCoverImage('');
              }}
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-10 pr-4 text-xs text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
            />
          </div>

          {/* Preview banner */}
          {currentCoverUrl && (
            <div className="mt-4 aspect-video w-full overflow-hidden rounded-lg border border-stone-100 bg-stone-50">
              <img src={currentCoverUrl} alt="Cover preview" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            </div>
          )}
        </div>

        {/* Summary input */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
            Brief Overview / Summary
          </label>
          <input
            id="form-summary-input"
            type="text"
            placeholder="A short hook or context to display in the main catalog... (optional)"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
          />
        </div>

        {/* Content body input */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
            Article Body <span className="text-red-500">*</span>
          </label>
          <textarea
            id="form-content-textarea"
            rows={12}
            required
            minLength={10}
            placeholder="Write your article here. You can use ### for subheadings and bullet points for lists. Double enter to create a new paragraph."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white p-4 font-sans text-stone-900 leading-relaxed placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
          />
        </div>

        {/* Tags management */}
        <div className="border border-stone-200 rounded-xl p-5 bg-white shadow-xs">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
            Categorization Tags
          </label>
          <div className="flex gap-2 mb-3">
            <input
              id="form-tag-input"
              type="text"
              placeholder="e.g. Design, React, Travel"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag(e);
                }
              }}
              className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
            />
            <button
              id="form-add-tag-btn"
              type="button"
              onClick={handleAddTag}
              className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 inline mr-1" />
              Add
            </button>
          </div>

          {/* Active Tags */}
          <div className="flex flex-wrap gap-1.5">
            {tags.length === 0 ? (
              <span className="text-xs text-stone-400 italic">No tags added yet. Type and click Add.</span>
            ) : (
              tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-md bg-stone-50 border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700"
                >
                  <span>{tag}</span>
                  <button
                    id={`remove-tag-${tag}`}
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-stone-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Submit / Cancel Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-6">
          <button
            id="form-cancel-bottom-btn"
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-200 bg-white px-5 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="form-submit-btn"
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-6 py-2 text-sm font-semibold text-white shadow-xs hover:bg-stone-800 disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? 'Publishing...' : postToEdit ? 'Save Changes' : 'Publish Article'}</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
}
