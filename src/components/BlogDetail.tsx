import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Tag, ArrowLeft, Edit, Trash2, Send, MessageSquare, AlertCircle, ShieldAlert } from 'lucide-react';
import { api } from '../lib/api.js';
import { BlogPost, Comment, User } from '../types.js';

interface BlogDetailProps {
  post: BlogPost;
  currentUser: User | null;
  token: string | null;
  onBack: () => void;
  onEdit: () => void;
  onDeleteSuccess: () => void;
  onAuthPrompt: () => void;
}

export default function BlogDetail({
  post,
  currentUser,
  token,
  onBack,
  onEdit,
  onDeleteSuccess,
  onAuthPrompt,
}: BlogDetailProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [postError, setPostError] = useState('');

  // Is current user authorized to modify the post?
  const isAuthor = currentUser && (currentUser.id === post.authorId || currentUser.id === 'admin-id');

  // Compute read time
  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readTime = Math.ceil(wordCount / 200);

  // Load comments
  const loadComments = async () => {
    try {
      setLoadingComments(true);
      const data = await api.getComments(post.id);
      setComments(data);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [post.id]);

  // Handle delete post
  const handleDeletePost = async () => {
    if (!token) return;
    if (!window.confirm('Are you absolutely sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingPost(true);
      setPostError('');
      await api.deletePost(post.id, token);
      onDeleteSuccess();
    } catch (err: any) {
      setPostError(err.message || 'Failed to delete post');
      setDeletingPost(false);
    }
  };

  // Handle post comment
  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newComment.trim()) return;

    try {
      setSubmittingComment(true);
      setCommentError('');
      const comment = await api.createComment(post.id, newComment.trim(), token);
      setComments((prev) => [...prev, comment]);
      setNewComment('');
    } catch (err: any) {
      setCommentError(err.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId: string) => {
    if (!token) return;
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.deleteComment(commentId, token);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete comment');
    }
  };

  // Format Date
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  // Simple rich text content renderer supporting bold and bullet points
  const renderContent = (content: string) => {
    return content.split('\n\n').map((paragraph, index) => {
      // Check if paragraph is list
      if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
        const items = paragraph.split('\n');
        return (
          <ul key={index} className="list-disc pl-6 mb-6 space-y-2 text-stone-700 leading-relaxed text-base md:text-lg">
            {items.map((item, i) => {
              const cleanItem = item.replace(/^[-*]\s+/, '');
              return <li key={i}>{parseInlineMarkdown(cleanItem)}</li>;
            })}
          </ul>
        );
      }

      // Check if header
      if (paragraph.startsWith('### ')) {
        return (
          <h4 key={index} className="font-serif text-xl font-bold text-stone-900 mt-8 mb-4">
            {paragraph.replace('### ', '')}
          </h4>
        );
      }
      if (paragraph.startsWith('## ')) {
        return (
          <h3 key={index} className="font-serif text-2xl font-bold text-stone-900 mt-10 mb-4 border-b border-stone-100 pb-2">
            {paragraph.replace('## ', '')}
          </h3>
        );
      }

      return (
        <p key={index} className="mb-6 text-stone-700 leading-relaxed text-base md:text-lg font-normal">
          {parseInlineMarkdown(paragraph)}
        </p>
      );
    });
  };

  // Simple parser for inline markdown like **bold** or `code`
  const parseInlineMarkdown = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-semibold text-stone-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="rounded-sm bg-stone-100 px-1.5 py-0.5 font-mono text-xs text-red-600 border border-stone-200/55">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-4xl mx-auto px-4 md:px-0 py-8 md:py-12"
    >
      {/* Back Button */}
      <button
        id="detail-back-btn"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors text-sm font-medium mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Articles</span>
      </button>

      {/* Post Error */}
      {postError && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-100 shadow-xs">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-500" />
          <span>{postError}</span>
        </div>
      )}

      {/* Hero Header */}
      <header className="mb-8 text-center md:text-left">
        {/* Date and Read Time */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-semibold tracking-wider text-stone-500 uppercase mb-4">
          <span>{formatDate(post.createdAt)}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-stone-300" />
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {readTime} Min Read
          </span>
        </div>

        {/* Title */}
        <h1 id="detail-post-title" className="font-serif text-3xl md:text-4xl lg:text-5xl font-extrabold text-stone-900 leading-tight tracking-tight mb-6">
          {post.title}
        </h1>

        {/* Author / Edit controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-b border-stone-200/80 py-4">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="h-10 w-10 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
              <img
                src={`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80`}
                alt={post.authorName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-left">
              <span className="block text-sm font-bold text-stone-900">{post.authorName}</span>
              <span className="text-xs text-stone-500">Author & Publisher</span>
            </div>
          </div>

          {/* Edit/Delete actions if authorized */}
          {isAuthor && (
            <div className="flex items-center justify-center gap-2">
              <button
                id="edit-post-btn"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 shadow-xs hover:bg-stone-50 hover:text-stone-900 transition-all cursor-pointer"
              >
                <Edit className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                id="delete-post-btn"
                onClick={handleDeletePost}
                disabled={deletingPost}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-600 shadow-xs hover:bg-red-50 hover:text-red-700 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Featured Cover Image */}
      {post.coverImage && (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-stone-100 mb-10 shadow-md border border-stone-200/50">
          <img
            src={post.coverImage}
            alt={post.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Post Content */}
      <article className="prose max-w-none border-b border-stone-200/80 pb-12 mb-12">
        {renderContent(post.content)}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8">
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-md bg-stone-100 border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600"
              >
                <Tag className="h-3 w-3" />
                {tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {/* Discussion section */}
      <section id="discussion-section" className="scroll-mt-6">
        <div className="flex items-center gap-2 mb-8">
          <MessageSquare className="h-5.5 w-5.5 text-stone-700" />
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Discussion ({comments.length})
          </h2>
        </div>

        {/* Write a comment */}
        {currentUser ? (
          <form onSubmit={handlePostComment} className="mb-10 bg-stone-50 border border-stone-200 rounded-xl p-4 md:p-5 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.username}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1">
                <textarea
                  id="new-comment-textarea"
                  rows={3}
                  required
                  minLength={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Join the discussion, write your comment..."
                  className="w-full resize-none rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
                />

                {commentError && (
                  <div className="mt-2 text-xs text-red-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{commentError}</span>
                  </div>
                )}

                <div className="flex justify-between items-center mt-3">
                  <span className="text-[11px] text-stone-400">
                    Logged in as <strong>@{currentUser.username}</strong>
                  </span>
                  <button
                    id="submit-comment-btn"
                    type="submit"
                    disabled={submittingComment || !newComment.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-stone-800 disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    <span>Post Comment</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-10 text-center border border-dashed border-stone-300 rounded-xl p-8 bg-stone-50/50">
            <p className="text-sm text-stone-500 mb-4">
              Do you want to participate in this discussion? Register or sign in to share your thoughts.
            </p>
            <button
              id="auth-prompt-btn"
              onClick={onAuthPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Log In / Register
            </button>
          </div>
        )}

        {/* Comment List */}
        {loadingComments ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 pb-6 border-b border-stone-100">
                <div className="h-8 w-8 rounded-full bg-stone-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-stone-200 rounded-sm w-1/4" />
                  <div className="h-3 bg-stone-200 rounded-sm w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 border border-stone-100 rounded-xl bg-white">
            <p className="text-sm text-stone-400 font-serif italic">
              No comments yet. Be the first to start the discussion!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence initial={false}>
              {comments.map((comment) => {
                const canDelete = currentUser && (
                  currentUser.id === comment.authorId || 
                  currentUser.id === post.authorId || 
                  currentUser.id === 'admin-id'
                );
                
                return (
                  <motion.div
                    id={`comment-item-${comment.id}`}
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex gap-3 pb-6 border-b border-stone-100 group text-left"
                  >
                    <div className="h-8 w-8 rounded-full bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                      <img
                        src={comment.authorAvatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80`}
                        alt={comment.authorName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-bold text-stone-900">
                            {comment.authorName}
                          </span>
                          <span className="text-[10px] text-stone-400">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        
                        {canDelete && (
                          <button
                            id={`delete-comment-${comment.id}`}
                            onClick={() => handleDeleteComment(comment.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-red-600 rounded-md transition-all cursor-pointer"
                            title="Delete Comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </motion.div>
  );
}
