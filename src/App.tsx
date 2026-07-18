import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Search, LogOut, Plus, LogIn, ChevronRight, Hash, Eye, Sparkles, FilterX } from 'lucide-react';
import { api } from './lib/api.js';
import { BlogPost, User } from './types.js';
import BlogCard from './components/BlogCard.js';
import BlogDetail from './components/BlogDetail.js';
import PostForm from './components/PostForm.js';
import AuthModal from './components/AuthModal.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Router / Navigation state
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [postToEdit, setPostToEdit] = useState<BlogPost | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Session recovery on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('blog_auth_token');
    const savedUser = localStorage.getItem('blog_auth_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setCurrentUser(JSON.parse(savedUser));
        // Verify token with backend
        api.getMe(savedToken)
          .then(({ user }) => {
            setCurrentUser(user);
            localStorage.setItem('blog_auth_user', JSON.stringify(user));
          })
          .catch(() => {
            // If expired
            handleLogout();
          });
      } catch {
        handleLogout();
      }
    }

    // Load initial blog posts
    loadAllPosts();
  }, []);

  const loadAllPosts = async () => {
    try {
      setLoading(true);
      const fetchedPosts = await api.getPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      console.error('Error fetching blog posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (user: User, userToken: string) => {
    setCurrentUser(user);
    setToken(userToken);
    localStorage.setItem('blog_auth_token', userToken);
    localStorage.setItem('blog_auth_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('blog_auth_token');
    localStorage.removeItem('blog_auth_user');
  };

  // Find unique tags across all posts
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    posts.forEach((post) => {
      if (post.tags) {
        post.tags.forEach((tag) => tagsSet.add(tag));
      }
    });
    return Array.from(tagsSet);
  }, [posts]);

  // Filter posts based on search query and selected tag
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag = !selectedTag || (post.tags && post.tags.includes(selectedTag));

      return matchesSearch && matchesTag;
    });
  }, [posts, searchQuery, selectedTag]);

  // Featured article (first matched article or latest in list)
  const featuredPost = useMemo(() => {
    if (searchQuery || selectedTag) return null; // No featured layout when active filters exist
    return posts[0] || null;
  }, [posts, searchQuery, selectedTag]);

  // Remaining list of posts excluding the featured one
  const catalogPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.id !== featuredPost.id);
  }, [filteredPosts, featuredPost]);

  // Handle post form submit (Save/Create/Update)
  const handleSavePost = async (postData: {
    title: string;
    summary: string;
    content: string;
    coverImage: string;
    tags: string[];
  }) => {
    if (!token) return;

    if (postToEdit) {
      // Update existing
      const updated = await api.updatePost(postToEdit.id, postData, token);
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } else {
      // Create new
      const created = await api.createPost(postData, token);
      setPosts((prev) => [created, ...prev]);
    }

    setIsWriting(false);
    setPostToEdit(null);
    loadAllPosts(); // reload for sorting
  };

  // Handle viewing post detail
  const activePost = useMemo(() => {
    if (!activePostId) return null;
    return posts.find((p) => p.id === activePostId) || null;
  }, [posts, activePostId]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 font-sans flex flex-col">
      {/* Top Banner Header */}
      <header className="border-b border-stone-200/80 bg-white sticky top-0 z-40 shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            
            {/* Logo */}
            <button
              id="home-logo-btn"
              onClick={() => {
                setActivePostId(null);
                setIsWriting(false);
                setPostToEdit(null);
                setSelectedTag(null);
              }}
              className="flex items-center gap-2.5 hover:opacity-85 transition-opacity cursor-pointer text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-white shadow-xs">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif text-lg font-black tracking-tight text-stone-900">THE DISCOURSE</span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest text-stone-400 block ml-0.5">Editorial Feed</span>
              </div>
            </button>

            {/* Actions / User Profile */}
            <div className="flex items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  {/* Create New Post button */}
                  {!isWriting && (
                    <button
                      id="header-create-post-btn"
                      onClick={() => {
                        setPostToEdit(null);
                        setIsWriting(true);
                        setActivePostId(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer shadow-xs"
                    >
                      <Plus className="h-4 w-4" />
                      <span className="hidden sm:inline">Write Article</span>
                    </button>
                  )}

                  {/* Profile info & Signout */}
                  <div className="h-8 w-8 rounded-full bg-stone-100 overflow-hidden border border-stone-200 shadow-inner">
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.username}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="hidden md:inline text-xs font-bold text-stone-700">@{currentUser.username}</span>

                  <button
                    id="header-signout-btn"
                    onClick={handleLogout}
                    className="rounded-lg p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-all cursor-pointer"
                    title="Log Out"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                  </button>
                </div>
              ) : (
                <button
                  id="header-signin-btn"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer shadow-xs"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 pb-16">
        <AnimatePresence mode="wait">
          
          {/* ================= LOADING SCREEN ================= */}
          {loading && (
            <motion.div
              key="loading-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24 text-stone-400"
            >
              <svg className="animate-spin h-8 w-8 text-stone-700 mb-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className="font-serif italic text-sm text-stone-500">Loading fine publications...</p>
            </motion.div>
          )}

          {/* ================= COMPOSER FORM (New/Edit) ================= */}
          {!loading && isWriting && (
            <motion.div key="form-view">
              <PostForm
                postToEdit={postToEdit}
                onSave={handleSavePost}
                onCancel={() => {
                  setIsWriting(false);
                  setPostToEdit(null);
                }}
              />
            </motion.div>
          )}

          {/* ================= ARTICLE READ VIEW ================= */}
          {!loading && !isWriting && activePost && (
            <motion.div key="read-view">
              <BlogDetail
                post={activePost}
                currentUser={currentUser}
                token={token}
                onBack={() => setActivePostId(null)}
                onEdit={() => {
                  setPostToEdit(activePost);
                  setIsWriting(true);
                }}
                onDeleteSuccess={() => {
                  setActivePostId(null);
                  loadAllPosts();
                }}
                onAuthPrompt={() => setAuthModalOpen(true)}
              />
            </motion.div>
          )}

          {/* ================= MAIN CATALOG / CATALOG GRID ================= */}
          {!loading && !isWriting && !activePost && (
            <motion.div
              key="catalog-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8"
            >
              {/* Cover intro branding */}
              <div className="border-b border-stone-200 pb-8 mb-8 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-stone-900 uppercase">
                      The Editorial Board
                    </h2>
                    <p className="text-stone-500 font-serif italic text-sm sm:text-base mt-2">
                      Thoughts, blueprints, and analytical columns authored by the community
                    </p>
                  </div>

                  {/* Quick stats */}
                  <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-stone-500 bg-white border border-stone-200/80 px-4 py-2.5 rounded-lg shadow-2xs">
                    <div><strong>{posts.length}</strong> Publications</div>
                    <div className="h-3 w-px bg-stone-300" />
                    <div><strong>{allTags.length}</strong> Topics</div>
                  </div>
                </div>
              </div>

              {/* Filtering, Searching, & Pills rail */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white border border-stone-200/80 p-4 rounded-xl shadow-xs">
                {/* Search box */}
                <div className="relative flex-1 max-w-md">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    id="catalog-search-input"
                    type="text"
                    placeholder="Search articles by title, keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 py-2 pl-9 pr-4 text-xs text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                {/* Tag Selection pills */}
                <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto max-w-full">
                  <button
                    id="all-tags-pill"
                    onClick={() => setSelectedTag(null)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      selectedTag === null
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-50 text-stone-500 border border-stone-200/80 hover:bg-stone-100 hover:text-stone-800'
                    }`}
                  >
                    All Articles
                  </button>
                  {allTags.map((tag) => {
                    const isSelected = selectedTag === tag;
                    return (
                      <button
                        id={`tag-pill-${tag}`}
                        key={tag}
                        onClick={() => setSelectedTag(tag)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-stone-900 text-white'
                            : 'bg-stone-50 text-stone-500 border border-stone-200/80 hover:bg-stone-100 hover:text-stone-800'
                        }`}
                      >
                        <Hash className="h-3 w-3 text-stone-400 shrink-0" />
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active filters summary */}
              {(searchQuery || selectedTag) && (
                <div className="flex items-center justify-between gap-4 bg-stone-100 rounded-lg px-4 py-2 text-xs text-stone-600 mb-8 border border-stone-200/50">
                  <div className="flex items-center gap-2">
                    <span>Active Filters:</span>
                    {selectedTag && <span className="bg-stone-900 text-white rounded px-2 py-0.5">Tag: #{selectedTag}</span>}
                    {searchQuery && <span className="bg-stone-900 text-white rounded px-2 py-0.5">Search: "{searchQuery}"</span>}
                  </div>
                  <button
                    id="clear-filters-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTag(null);
                    }}
                    className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 transition-colors font-semibold cursor-pointer"
                  >
                    <FilterX className="h-3.5 w-3.5" />
                    <span>Clear Filters</span>
                  </button>
                </div>
              )}

              {/* Catalog layout */}
              {filteredPosts.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-stone-300 rounded-2xl bg-white shadow-xs max-w-xl mx-auto">
                  <FilterX className="h-10 w-10 text-stone-300 mx-auto mb-3" />
                  <h3 className="font-serif text-lg font-bold text-stone-800">No Publications Found</h3>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 leading-relaxed">
                    We couldn't find any articles matching your filters. Try adjusting your search keyword or selecting a different topic.
                  </p>
                  {(searchQuery || selectedTag) && (
                    <button
                      id="no-results-clear-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTag(null);
                      }}
                      className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-stone-800 transition-all cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-12">
                  
                  {/* --- FEATURED ARTICLE LAYOUT --- */}
                  {featuredPost && (
                    <section id="featured-article-section" className="text-left">
                      <div className="mb-4 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span className="text-xs font-bold uppercase tracking-widest text-stone-500">FEATURED PUBLICATION</span>
                      </div>
                      
                      <div
                        id={`featured-card-${featuredPost.id}`}
                        onClick={() => setActivePostId(featuredPost.id)}
                        className="group relative grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-all hover:border-stone-300 hover:shadow-lg cursor-pointer"
                      >
                        {/* Banner cover */}
                        <div className="relative aspect-video lg:aspect-auto lg:col-span-7 overflow-hidden bg-stone-100 border-b lg:border-b-0 lg:border-r border-stone-200/50">
                          <img
                            src={featuredPost.coverImage}
                            alt={featuredPost.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-102"
                          />
                        </div>

                        {/* Text info */}
                        <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                          <div>
                            {/* Tags */}
                            {featuredPost.tags && featuredPost.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-4">
                                {featuredPost.tags.slice(0, 2).map((tag, i) => (
                                  <span
                                    key={i}
                                    className="bg-stone-50 border border-stone-200/80 text-stone-500 uppercase tracking-wider font-semibold rounded px-2.5 py-0.5 text-[9px]"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Title */}
                            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight group-hover:text-stone-700 transition-colors mb-3">
                              {featuredPost.title}
                            </h3>

                            {/* Summary */}
                            <p className="text-stone-500 text-sm sm:text-base leading-relaxed line-clamp-4 sm:line-clamp-5">
                              {featuredPost.summary}
                            </p>
                          </div>

                          {/* Footer details */}
                          <div className="border-t border-stone-100 pt-5 mt-6 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="h-8 w-8 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                                <img
                                  src={`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80`}
                                  alt={featuredPost.authorName}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="text-left">
                                <span className="block text-xs font-bold text-stone-900">{featuredPost.authorName}</span>
                                <span className="block text-[10px] text-stone-400">
                                  {new Date(featuredPost.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 group-hover:text-stone-600 transition-colors">
                              <span>Read Article</span>
                              <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                            </span>
                          </div>

                        </div>
                      </div>
                    </section>
                  )}

                  {/* --- BLOG GRID CATALOG --- */}
                  <section id="catalog-grid-section" className="text-left">
                    {featuredPost && (
                      <h4 className="font-serif text-lg font-bold text-stone-900 border-b border-stone-200/80 pb-3 mb-6">
                        All Publications
                      </h4>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                      {catalogPosts.map((post) => (
                        <div key={post.id} className="h-full">
                          <BlogCard
                            post={post}
                            onClick={() => setActivePostId(post.id)}
                          />
                        </div>
                      ))}
                    </div>
                  </section>

                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Modern footer */}
      <footer className="border-t border-stone-200/80 bg-white py-12 text-center text-xs text-stone-400 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-serif italic text-stone-500 mb-2">Designed with architectural minimalism & typography focus</p>
          <p>&copy; {new Date().getFullYear()} The Discourse Editorial. Built on Node.js & React. All rights reserved.</p>
        </div>
      </footer>

      {/* Authentication Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
