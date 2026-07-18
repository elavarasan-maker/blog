import { User, BlogPost, Comment } from '../types.js';

const API_BASE = '/api';

function getHeaders(token?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(username: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error || 'Login failed');
    }
    return res.json();
  },

  async register(username: string, password: string, avatarUrl?: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ username, password, avatarUrl }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(err.error || 'Registration failed');
    }
    return res.json();
  },

  async getMe(token: string): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: getHeaders(token),
    });
    if (!res.ok) {
      throw new Error('Session expired');
    }
    return res.json();
  },

  // Posts
  async getPosts(): Promise<BlogPost[]> {
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch posts');
    }
    const data = await res.json();
    return data.posts;
  },

  async getPost(idOrSlug: string): Promise<BlogPost> {
    const res = await fetch(`${API_BASE}/posts/${idOrSlug}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Post not found');
    }
    const data = await res.json();
    return data.post;
  },

  async createPost(
    post: { title: string; summary: string; content: string; coverImage: string; tags: string[] },
    token: string
  ): Promise<BlogPost> {
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(post),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to create post' }));
      throw new Error(err.error || 'Failed to create post');
    }
    const data = await res.json();
    return data.post;
  },

  async updatePost(
    id: string,
    post: { title: string; summary: string; content: string; coverImage: string; tags: string[] },
    token: string
  ): Promise<BlogPost> {
    const res = await fetch(`${API_BASE}/posts/${id}`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(post),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to update post' }));
      throw new Error(err.error || 'Failed to update post');
    }
    const data = await res.json();
    return data.post;
  },

  async deletePost(id: string, token: string): Promise<void> {
    const res = await fetch(`${API_BASE}/posts/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to delete post' }));
      throw new Error(err.error || 'Failed to delete post');
    }
  },

  // Comments
  async getComments(postId: string): Promise<Comment[]> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch comments');
    }
    const data = await res.json();
    return data.comments;
  },

  async createComment(postId: string, content: string, token: string): Promise<Comment> {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to post comment' }));
      throw new Error(err.error || 'Failed to post comment');
    }
    const data = await res.json();
    return data.comment;
  },

  async deleteComment(commentId: string, token: string): Promise<void> {
    const res = await fetch(`${API_BASE}/comments/${commentId}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to delete comment' }));
      throw new Error(err.error || 'Failed to delete comment');
    }
  }
};
