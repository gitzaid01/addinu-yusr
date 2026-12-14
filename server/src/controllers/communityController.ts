import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import * as communityService from "../services/communityService";

export const getPublishedPosts = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const posts = await communityService.getPublishedCommunityPosts();
    res.status(200).json({ success: true, data: posts });
  } catch (error) {
    next(error);
  }
};

export const getAdminPosts = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const posts = await communityService.getAllCommunityPostsAdmin();
    res.status(200).json({ success: true, data: posts });
  } catch (error) {
    next(error);
  }
};

export const createPost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const post = await communityService.createCommunityPost({
      ...req.body,
      authorId: req.user!.userId,
    });
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const post = await communityService.updateCommunityPost(req.params.id, req.body);
    res.status(200).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await communityService.deleteCommunityPost(req.params.id);
    res.status(200).json({ success: true, message: "Community post deleted successfully" });
  } catch (error) {
    next(error);
  }
};
