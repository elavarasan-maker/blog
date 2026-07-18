import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { dbService, hashPassword } from './src/server/db.js';

interface AuthenticatedRequest extends Request {
  userId?: string;
  username?: string;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());

  // Simple token helper: "token-<userId>-<timestamp>"
  const generateToken = (userId: string) => {
    return `session-${userId}-${Date.now()}`;
  };

  const getUserIdFromToken = (token: string): string | null => {
    if (!token || !token.startsWith('session-')) return null;
    const parts = token.split('-');
    if (parts.length < 3) return null;
    return parts[1]; // Extract user ID
  };

  // Auth Middleware
  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authorization token required' });
      return;
    }

    const token = authHeader.substring(7);
    const userId = getUserIdFromToken(token);
    if (!userId) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    const user = dbService.getUserById(userId);
    if (!user) {
      res.status(401).json({ error: 'User session invalid' });
      return;
    }

    req.userId = user.id;
    req.username = user.username;
    next();
  };

  // Optional Auth Middleware (for comments or reads if needed, but not strictly blocking)
  const optionalAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const userId = getUserIdFromToken(token);
      if (userId) {
        const user = dbService.getUserById(userId);
        if (user) {
          req.userId = user.id;
          req.username = user.username;
        }
      }
    }
    next();
  };

  // ================= API ROUTES =================

  // --- Auth API ---
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { username, password, avatarUrl } = req.body;

      if (!username || typeof username !== 'string' || username.trim().length < 3) {
        res.status(400).json({ error: 'Username must be at least 3 characters long' });
        return;
      }

      if (!password || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters long' });
        return;
      }

      // Check if user already exists
      const existing = dbService.getUserByUsername(username);
      if (existing) {
        res.status(400).json({ error: 'Username is already taken' });
        return;
      }

      const passwordHash = hashPassword(password);
      const user = dbService.createUser(username.trim(), passwordHash, avatarUrl);
      const token = generateToken(user.id);

      res.status(201).json({ user, token });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error registering user' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required' });
        return;
      }

      const user = dbService.getUserByUsername(username);
      if (!user) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
      }

      const incomingHash = hashPassword(password);
      if (user.passwordHash !== incomingHash) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
      }

      const token = generateToken(user.id);
      const { passwordHash: _, ...safeUser } = user;

      res.json({ user: safeUser, token });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error logging in' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = dbService.getUserById(req.userId!);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      res.json({ user });
    } catch (error: any) {
      res.status(500).json({ error: 'Error fetching user profile' });
    }
  });

  // --- Blog Posts API ---
  app.get('/api/posts', (req: Request, res: Response) => {
    try {
      const posts = dbService.getPosts();
      res.json({ posts });
    } catch (error: any) {
      res.status(500).json({ error: 'Error fetching posts' });
    }
  });

  app.get('/api/posts/:idOrSlug', (req: Request, res: Response) => {
    try {
      const { idOrSlug } = req.params;
      let post = dbService.getPostById(idOrSlug);
      if (!post) {
        post = dbService.getPostBySlug(idOrSlug);
      }

      if (!post) {
        res.status(404).json({ error: 'Blog post not found' });
        return;
      }

      res.json({ post });
    } catch (error: any) {
      res.status(500).json({ error: 'Error fetching post' });
    }
  });

  app.post('/api/posts', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, summary, content, coverImage, tags } = req.body;

      if (!title || typeof title !== 'string' || title.trim().length < 5) {
        res.status(400).json({ error: 'Title must be at least 5 characters' });
        return;
      }

      if (!content || typeof content !== 'string' || content.trim().length < 10) {
        res.status(400).json({ error: 'Content must be at least 10 characters' });
        return;
      }

      const parsedTags = Array.isArray(tags) ? tags : [];

      const post = dbService.createPost(
        title.trim(),
        summary ? summary.trim() : '',
        content.trim(),
        coverImage ? coverImage.trim() : '',
        req.userId!,
        req.username!,
        parsedTags
      );

      res.status(201).json({ post });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error creating post' });
    }
  });

  app.put('/api/posts/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { title, summary, content, coverImage, tags } = req.body;

      if (!title || typeof title !== 'string' || title.trim().length < 5) {
        res.status(400).json({ error: 'Title must be at least 5 characters' });
        return;
      }

      if (!content || typeof content !== 'string' || content.trim().length < 10) {
        res.status(400).json({ error: 'Content must be at least 10 characters' });
        return;
      }

      const parsedTags = Array.isArray(tags) ? tags : [];

      const post = dbService.updatePost(
        id,
        req.userId!,
        title.trim(),
        summary ? summary.trim() : '',
        content.trim(),
        coverImage ? coverImage.trim() : '',
        parsedTags
      );

      res.json({ post });
    } catch (error: any) {
      const status = error.message.includes('Unauthorized') ? 403 : 404;
      res.status(status).json({ error: error.message || 'Error updating post' });
    }
  });

  app.delete('/api/posts/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      dbService.deletePost(id, req.userId!);
      res.json({ success: true, message: 'Post and comments deleted successfully' });
    } catch (error: any) {
      const status = error.message.includes('Unauthorized') ? 403 : 404;
      res.status(status).json({ error: error.message || 'Error deleting post' });
    }
  });

  // --- Comments API ---
  app.get('/api/posts/:postId/comments', (req: Request, res: Response) => {
    try {
      const { postId } = req.params;
      const comments = dbService.getCommentsForPost(postId);
      res.json({ comments });
    } catch (error: any) {
      res.status(500).json({ error: 'Error fetching comments' });
    }
  });

  app.post('/api/posts/:postId/comments', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { postId } = req.params;
      const { content } = req.body;

      if (!content || typeof content !== 'string' || content.trim().length < 2) {
        res.status(400).json({ error: 'Comment content must be at least 2 characters long' });
        return;
      }

      const user = dbService.getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'Authenticated user profile not found' });
        return;
      }

      const comment = dbService.createComment(
        postId,
        req.userId!,
        req.username!,
        user.avatarUrl,
        content.trim()
      );

      res.status(201).json({ comment });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error posting comment' });
    }
  });

  app.delete('/api/comments/:commentId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { commentId } = req.params;
      dbService.deleteComment(commentId, req.userId!);
      res.json({ success: true, message: 'Comment deleted successfully' });
    } catch (error: any) {
      const status = error.message.includes('Unauthorized') ? 403 : 404;
      res.status(status).json({ error: error.message || 'Error deleting comment' });
    }
  });

  // ================= VITE CLIENT INTEGRATION =================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://localhost:${PORT} under NODE_ENV=${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
});
