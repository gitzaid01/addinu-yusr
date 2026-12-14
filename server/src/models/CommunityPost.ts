import mongoose, { Schema, Document } from "mongoose";

export type CommunityPostCategory = "ANNOUNCEMENT" | "DISCUSSION" | "RESOURCE" | "EVENT" | "SCHOLARLY_NOTE";
export type CommunityPostStatus = "PUBLISHED" | "DRAFT";

export interface ICommunityLink {
  label: string;
  url: string;
}

export interface ICommunityPost extends Document {
  title: string;
  category: CommunityPostCategory;
  content: string;
  links: ICommunityLink[];
  sharedInfo?: string;
  isPinned: boolean;
  status: CommunityPostStatus;
  authorId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CommunityLinkSchema = new Schema<ICommunityLink>(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["ANNOUNCEMENT", "DISCUSSION", "RESOURCE", "EVENT", "SCHOLARLY_NOTE"],
      default: "DISCUSSION",
    },
    content: { type: String, required: true },
    links: { type: [CommunityLinkSchema], default: [] },
    sharedInfo: { type: String, trim: true },
    isPinned: { type: Boolean, default: false },
    status: { type: String, enum: ["PUBLISHED", "DRAFT"], default: "PUBLISHED" },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

CommunityPostSchema.set("toJSON", {
  transform: (_doc, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const CommunityPost = mongoose.model<ICommunityPost>("CommunityPost", CommunityPostSchema);
