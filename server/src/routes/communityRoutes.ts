import { Router } from "express";
import * as communityController from "../controllers/communityController";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { validateBody, communityPostSchema } from "../validators";

const router = Router();

// Public Community Forum posts
router.get("/community/posts", communityController.getPublishedPosts);

// Admin Community Forum management
router.get("/admin/community/posts", requireAuth, requireAdmin, communityController.getAdminPosts);
router.post(
  "/admin/community/posts",
  requireAuth,
  requireAdmin,
  validateBody(communityPostSchema),
  communityController.createPost
);
router.patch(
  "/admin/community/posts/:id",
  requireAuth,
  requireAdmin,
  validateBody(communityPostSchema.partial()),
  communityController.updatePost
);
router.delete("/admin/community/posts/:id", requireAuth, requireAdmin, communityController.deletePost);

export default router;
