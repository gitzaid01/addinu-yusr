import { CommunityPost, ICommunityPost, CommunityPostCategory, CommunityPostStatus, ICommunityLink } from "../models/CommunityPost";

export interface CreateCommunityPostInput {
  title: string;
  category?: CommunityPostCategory;
  content: string;
  links?: ICommunityLink[];
  sharedInfo?: string;
  isPinned?: boolean;
  status?: CommunityPostStatus;
  authorId: string;
}

export const createCommunityPost = async (input: CreateCommunityPostInput) => {
  return CommunityPost.create(input);
};

export const updateCommunityPost = async (id: string, updates: Partial<ICommunityPost>) => {
  const post = await CommunityPost.findById(id);
  if (!post) {
    const error: any = new Error("Community post not found");
    error.statusCode = 404;
    throw error;
  }

  Object.assign(post, updates);
  await post.save();
  return post.populate("authorId", "name role");
};

export const deleteCommunityPost = async (id: string) => {
  const deleted = await CommunityPost.findByIdAndDelete(id);
  if (!deleted) {
    const error: any = new Error("Community post not found");
    error.statusCode = 404;
    throw error;
  }
  return true;
};

export const getPublishedCommunityPosts = async () => {
  return CommunityPost.find({ status: "PUBLISHED" })
    .populate("authorId", "name role")
    .sort({ isPinned: -1, createdAt: -1 });
};

export const getAllCommunityPostsAdmin = async () => {
  return CommunityPost.find()
    .populate("authorId", "name role")
    .sort({ isPinned: -1, createdAt: -1 });
};
