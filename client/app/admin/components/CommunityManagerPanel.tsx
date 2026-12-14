"use client";

import { useState } from "react";
import { communityService } from "@/lib/api";

interface LinkItem {
  label: string;
  url: string;
}

interface Props {
  posts: any[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { text: string; type: "success" | "error" }) => void;
}

export default function CommunityManagerPanel({ posts, onRefresh, onNotify }: Props) {
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"ANNOUNCEMENT" | "DISCUSSION" | "RESOURCE" | "EVENT" | "SCHOLARLY_NOTE">("DISCUSSION");
  const [content, setContent] = useState("");
  const [sharedInfo, setSharedInfo] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [status, setStatus] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED");
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  const resetForm = () => {
    setEditingPostId(null);
    setTitle("");
    setCategory("DISCUSSION");
    setContent("");
    setSharedInfo("");
    setIsPinned(false);
    setStatus("PUBLISHED");
    setLinks([]);
    setNewLinkLabel("");
    setNewLinkUrl("");
  };

  const handleAddLinkRow = () => {
    if (!newLinkLabel.trim() || !newLinkUrl.trim()) {
      onNotify({ text: "Enter both a link label and URL before adding.", type: "error" });
      return;
    }
    setLinks((prev) => [...prev, { label: newLinkLabel.trim(), url: newLinkUrl.trim() }]);
    setNewLinkLabel("");
    setNewLinkUrl("");
  };

  const handleUpdateLink = (index: number, field: "label" | "url", value: string) => {
    setLinks((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const handleRemoveLink = (index: number) => {
    setLinks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: title.trim(),
        category,
        content: content.trim(),
        sharedInfo: sharedInfo.trim(),
        isPinned,
        status,
        links: links.filter((l) => l.label.trim() && l.url.trim()),
      };
      if (editingPostId) {
        await communityService.updatePost(editingPostId, payload);
        onNotify({ text: "Community post updated successfully!", type: "success" });
      } else {
        await communityService.createPost(payload);
        onNotify({ text: "Community post published!", type: "success" });
      }
      resetForm();
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to save community post", type: "error" });
    }
  };

  const handleEdit = (post: any) => {
    setEditingPostId(post.id || post._id);
    setTitle(post.title || "");
    setCategory(post.category || "DISCUSSION");
    setContent(post.content || "");
    setSharedInfo(post.sharedInfo || "");
    setIsPinned(Boolean(post.isPinned));
    setStatus(post.status || "PUBLISHED");
    setLinks(Array.isArray(post.links) ? post.links.map((l: any) => ({ label: l.label, url: l.url })) : []);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this community post permanently?")) return;
    try {
      await communityService.deletePost(id);
      onNotify({ text: "Community post deleted.", type: "success" });
      if (editingPostId === id) resetForm();
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to delete community post", type: "error" });
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 font-sans">
      {/* Form */}
      <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
        <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
            {editingPostId ? "Edit Community Post" : "Create Community Post"}
          </span>
          {editingPostId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[11px] font-bold text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Post Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekly Tajweed Study Circle & Resource Links"
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold focus:outline-none focus:border-[#166236]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold focus:outline-none focus:border-[#166236]"
              >
                <option value="DISCUSSION">DISCUSSION</option>
                <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                <option value="RESOURCE">RESOURCE</option>
                <option value="EVENT">EVENT</option>
                <option value="SCHOLARLY_NOTE">SCHOLARLY NOTE</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold focus:outline-none focus:border-[#166236]"
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Post Content</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write community update, discussion prompt, or announcement..."
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 focus:outline-none focus:border-[#166236] resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">
              Shared Information Block (Optional — Clear to Remove)
            </label>
            <textarea
              rows={2}
              value={sharedInfo}
              onChange={(e) => setSharedInfo(e.target.value)}
              placeholder="Class timings, instructions, contact note, or reference details..."
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 focus:outline-none focus:border-[#166236] resize-none"
            />
          </div>

          {/* Add / Change / Remove Links */}
          <div className="bg-[#faf8f5] border border-[#e6e0d4] rounded-2xl p-3.5 space-y-2.5">
            <div className="text-[11px] font-bold text-[#166236] uppercase">
              Links in Post ({links.length})
            </div>

            {links.map((lnk, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={lnk.label}
                  onChange={(e) => handleUpdateLink(idx, "label", e.target.value)}
                  placeholder="Label"
                  className="col-span-4 bg-white border border-gray-200 rounded-lg p-1.5 text-[11px] font-semibold"
                />
                <input
                  type="text"
                  value={lnk.url}
                  onChange={(e) => handleUpdateLink(idx, "url", e.target.value)}
                  placeholder="https://..."
                  className="col-span-6 bg-white border border-gray-200 rounded-lg p-1.5 text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveLink(idx)}
                  className="col-span-2 bg-red-50 text-red-700 border border-red-200 rounded-lg py-1.5 text-[10px] font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="grid grid-cols-12 gap-1.5 pt-1">
              <input
                type="text"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                placeholder="Link label"
                className="col-span-4 bg-white border border-gray-200 rounded-lg p-2 text-[11px]"
              />
              <input
                type="url"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                placeholder="https://..."
                className="col-span-6 bg-white border border-gray-200 rounded-lg p-2 text-[11px]"
              />
              <button
                type="button"
                onClick={handleAddLinkRow}
                className="col-span-2 bg-[#166236] text-white rounded-lg py-2 text-[10px] font-bold cursor-pointer"
              >
                + Add
              </button>
            </div>
          </div>

          <label className="flex items-center space-x-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="rounded border-gray-300 text-[#166236]"
            />
            <span>Pin this post to top of Community Forum</span>
          </label>

          <button
            type="submit"
            className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase shadow-xs hover:bg-[#114e2a] transition-all cursor-pointer"
          >
            {editingPostId ? "Save Post Changes" : "Publish Community Post"}
          </button>
        </form>
      </div>

      {/* Existing Posts List */}
      <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <h2 className="font-bold text-base text-[#14241c] uppercase">
            All Community Posts ({posts.length})
          </h2>
        </div>

        {posts.length === 0 ? (
          <div className="py-10 text-center text-xs text-gray-500">
            No community posts created yet. Create your first community post using the form.
          </div>
        ) : (
          <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
            {posts.map((post: any) => {
              const pid = post.id || post._id;
              return (
                <div
                  key={pid}
                  className="p-4 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {post.isPinned && (
                        <span className="bg-[#c29d59] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                          Pinned
                        </span>
                      )}
                      <span className="bg-[#166236] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                        {post.category}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-100 text-[#166236] border border-emerald-200"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(post)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#e6e0d4] text-[#166236] text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pid)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-sm text-[#14241c]">{post.title}</h3>
                  <p className="text-gray-600 line-clamp-2">{post.content}</p>
                  {post.sharedInfo && (
                    <div className="text-[11px] bg-white border border-[#e6e0d4] rounded-lg p-2 text-gray-700">
                      <strong>Shared Info:</strong> {post.sharedInfo}
                    </div>
                  )}
                  {Array.isArray(post.links) && post.links.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.links.map((lnk: any, lIdx: number) => (
                        <span
                          key={lIdx}
                          className="bg-white border border-[#166236]/25 text-[#166236] px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        >
                          {lnk.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
