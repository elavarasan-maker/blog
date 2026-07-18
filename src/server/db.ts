import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, BlogPost, Comment } from '../types.js';

const DB_FILE = path.join(process.cwd(), 'blog_database.json');

interface DBStructure {
  users: Array<User & { passwordHash: string }>;
  posts: BlogPost[];
  comments: Comment[];
}

const DEFAULT_DB: DBStructure = {
  users: [],
  posts: [
    {
      id: 'post-1',
      title: 'Welcome to our New Blog Platform!',
      slug: 'welcome-to-our-new-blog-platform',
      summary: 'An introduction to this modern, full-stack blogging platform. Learn about the features and how you can get involved.',
      content: 'Hello and welcome!\n\nThis is the very first post on our brand new blogging platform. We built this application using a modern full-stack architecture featuring **React, TypeScript, Express, and Tailwind CSS**.\n\n### What can you do here?\n1. **Read & Search:** Browse through articles and use the tags or search bar to find exactly what you are interested in.\n2. **Register & Log In:** Create an account to become a part of our community. You can choose a custom avatar and manage your sessions.\n3. **Publish Articles:** Once logged in, you can write, edit, and delete your own blog posts with support for text formatting and tags.\n4. **Comment & Engage:** Share your thoughts on any post using the real-time comments section!\n\n### Core Technologies\n- **Frontend:** React 19, Motion animations, and Lucide icons.\n- **Backend:** Node.js Express server with robust REST APIs.\n- **Styling:** Tailwind CSS for a gorgeous, responsive Swiss/Editorial theme.\n- **Database:** Fully-fledged, secure local JSON persistence with Node.js.\n\nWe hope you enjoy using this application as much as we enjoyed building it!',
      coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60',
      authorId: 'admin-id',
      authorName: 'Alex Mercer (Admin)',
      tags: ['Introduction', 'Tech', 'React'],
      createdAt: new Date('2026-07-15T12:00:00Z').toISOString(),
      updatedAt: new Date('2026-07-15T12:00:00Z').toISOString(),
    },
    {
      id: 'post-2',
      title: 'The Art of Writing Clean TypeScript Code',
      slug: 'the-art-of-writing-clean-typescript-code',
      summary: 'Discover key principles and practical tips for writing maintainable, type-safe, and highly robust TypeScript applications.',
      content: 'TypeScript has quickly become the industry standard for large-scale web applications. But simply using types doesn\'t automatically make your code clean or maintainable. Let\'s explore some best practices.\n\n### 1. Avoid the `any` Escape Hatch\nThe `any` type is a bypass of the compiler. It completely defeats the purpose of using TypeScript. Instead, use `unknown` if you truly don\'t know the type, or write custom Type Guards.\n\n```typescript\n// Avoid\nfunction logValue(value: any) {\n  console.log(value.toUpperCase()); // Might crash!\n}\n\n// Prefer\nfunction logValueSafe(value: unknown) {\n  if (typeof value === \'string\') {\n    console.log(value.toUpperCase()); // Safe and checked!\n  }\n}\n```\n\n### 2. Leverage Discriminated Unions\nDiscriminated unions are extremely powerful for modeling state, especially in Redux reducers, machine states, or response models.\n\n```typescript\ninterface SuccessState {\n  status: \'success\';\n  data: string[];\n}\n\ninterface ErrorState {\n  status: \'error\';\n  message: string;\n}\n\ntype FetchState = SuccessState | ErrorState;\n```\n\n### 3. Keep Your Types Small and Modular\nJust like components, types should be modular and reusable. Define your core models in a separate `types.ts` file so they can be easily shared between the frontend and the backend.\n\nWhat are your favorite TypeScript tricks? Share them in the comments below!',
      coverImage: 'https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=800&auto=format&fit=crop&q=60',
      authorId: 'admin-id',
      authorName: 'Alex Mercer (Admin)',
      tags: ['TypeScript', 'Coding', 'WebDev'],
      createdAt: new Date('2026-07-16T15:30:00Z').toISOString(),
      updatedAt: new Date('2026-07-16T15:30:00Z').toISOString(),
    }
  ],
  comments: [
    {
      id: 'comment-1',
      postId: 'post-1',
      authorId: 'reader-1',
      authorName: 'Sarah Connor',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      content: 'This looks amazing! The UI is incredibly clean, and the responsiveness is top-notch. Love the Editorial feel.',
      createdAt: new Date('2026-07-15T14:15:00Z').toISOString(),
    },
    {
      id: 'comment-2',
      postId: 'post-1',
      authorId: 'admin-id',
      authorName: 'Alex Mercer (Admin)',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      content: 'Thank you Sarah! Appreciate the feedback. We are planning to add more advanced text editing features soon.',
      createdAt: new Date('2026-07-15T14:30:00Z').toISOString(),
    },
    {
      id: 'comment-3',
      postId: 'post-2',
      authorId: 'reader-2',
      authorName: 'John Doe',
      authorAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      content: 'Discriminated unions changed the way I write React reducers. This is a solid, concise summary!',
      createdAt: new Date('2026-07-16T18:05:00Z').toISOString(),
    }
  ]
};

// Seed admin account
const adminPasswordHash = crypto.createHash('sha256').update('admin123').digest('hex');
DEFAULT_DB.users.push({
  id: 'admin-id',
  username: 'admin',
  passwordHash: adminPasswordHash,
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  createdAt: new Date('2026-07-15T00:00:00Z').toISOString()
});

function loadDB(): DBStructure {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading DB file, falling back to default:', error);
    return DEFAULT_DB;
  }
}

function saveDB(db: DBStructure): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving DB file:', error);
  }
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export const dbService = {
  // Users
  getUsers() {
    const db = loadDB();
    return db.users.map(({ passwordHash, ...user }) => user);
  },

  getUserById(id: string) {
    const db = loadDB();
    const user = db.users.find(u => u.id === id);
    if (!user) return null;
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  getUserByUsername(username: string) {
    const db = loadDB();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    return user || null;
  },

  createUser(username: string, passwordHash: string, avatarUrl?: string): User {
    const db = loadDB();
    const existing = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existing) {
      throw new Error('Username already exists');
    }

    const defaultAvatars = [
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    ];
    const finalAvatar = avatarUrl || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

    const newUser = {
      id: 'user-' + Math.random().toString(36).substring(2, 11),
      username,
      passwordHash,
      avatarUrl: finalAvatar,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveDB(db);

    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  // Posts
  getPosts(): BlogPost[] {
    const db = loadDB();
    return [...db.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getPostById(id: string): BlogPost | null {
    const db = loadDB();
    return db.posts.find(p => p.id === id) || null;
  },

  getPostBySlug(slug: string): BlogPost | null {
    const db = loadDB();
    return db.posts.find(p => p.slug === slug) || null;
  },

  createPost(title: string, summary: string, content: string, coverImage: string, authorId: string, authorName: string, tags: string[]): BlogPost {
    const db = loadDB();
    
    // Create slug from title
    let slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    
    if (!slug) {
      slug = 'untitled-' + Math.random().toString(36).substring(2, 6);
    }

    // Handle slug collisions
    let finalSlug = slug;
    let counter = 1;
    while (db.posts.some(p => p.slug === finalSlug)) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    const defaultCovers = [
      'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=800&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=60'
    ];
    const finalCover = coverImage || defaultCovers[Math.floor(Math.random() * defaultCovers.length)];

    const newPost: BlogPost = {
      id: 'post-' + Math.random().toString(36).substring(2, 11),
      title,
      slug: finalSlug,
      summary: summary || (content.substring(0, 150) + '...'),
      content,
      coverImage: finalCover,
      authorId,
      authorName,
      tags: tags.map(t => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.posts.push(newPost);
    saveDB(db);
    return newPost;
  },

  updatePost(id: string, authorId: string, title: string, summary: string, content: string, coverImage: string, tags: string[]): BlogPost {
    const db = loadDB();
    const postIndex = db.posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      throw new Error('Post not found');
    }

    const post = db.posts[postIndex];
    if (post.authorId !== authorId && authorId !== 'admin-id') {
      throw new Error('Unauthorized to edit this post');
    }

    // Re-generate slug if title changed
    let finalSlug = post.slug;
    if (post.title !== title) {
      let slug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      
      if (!slug) {
        slug = 'post';
      }

      finalSlug = slug;
      let counter = 1;
      while (db.posts.some(p => p.slug === finalSlug && p.id !== id)) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
    }

    const updatedPost: BlogPost = {
      ...post,
      title,
      slug: finalSlug,
      summary: summary || (content.substring(0, 150) + '...'),
      content,
      coverImage: coverImage || post.coverImage,
      tags: tags.map(t => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString()
    };

    db.posts[postIndex] = updatedPost;
    saveDB(db);
    return updatedPost;
  },

  deletePost(id: string, authorId: string): boolean {
    const db = loadDB();
    const post = db.posts.find(p => p.id === id);
    if (!post) {
      throw new Error('Post not found');
    }

    if (post.authorId !== authorId && authorId !== 'admin-id') {
      throw new Error('Unauthorized to delete this post');
    }

    db.posts = db.posts.filter(p => p.id !== id);
    // Also delete comments for this post
    db.comments = db.comments.filter(c => c.postId !== id);
    
    saveDB(db);
    return true;
  },

  // Comments
  getCommentsForPost(postId: string): Comment[] {
    const db = loadDB();
    return db.comments
      .filter(c => c.postId === postId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },

  createComment(postId: string, authorId: string, authorName: string, authorAvatar: string, content: string): Comment {
    const db = loadDB();
    
    // Check if post exists
    if (!db.posts.some(p => p.id === postId)) {
      throw new Error('Post not found');
    }

    const newComment: Comment = {
      id: 'comment-' + Math.random().toString(36).substring(2, 11),
      postId,
      authorId,
      authorName,
      authorAvatar,
      content,
      createdAt: new Date().toISOString()
    };

    db.comments.push(newComment);
    saveDB(db);
    return newComment;
  },

  deleteComment(commentId: string, authorId: string): boolean {
    const db = loadDB();
    const commentIndex = db.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) {
      throw new Error('Comment not found');
    }

    const comment = db.comments[commentIndex];
    const post = db.posts.find(p => p.id === comment.postId);

    // Allowed if user is the comment author, or user is the post author, or user is an admin
    const isCommentAuthor = comment.authorId === authorId;
    const isPostAuthor = post ? post.authorId === authorId : false;
    const isAdmin = authorId === 'admin-id';

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      throw new Error('Unauthorized to delete this comment');
    }

    db.comments = db.comments.filter(c => c.id !== commentId);
    saveDB(db);
    return true;
  }
};
