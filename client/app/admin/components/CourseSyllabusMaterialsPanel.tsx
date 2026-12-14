"use client";

import { useState } from "react";
import { courseService } from "@/lib/api";

interface Props {
  course: any;
  onRefresh: () => Promise<void>;
  onNotify: (msg: { text: string; type: "success" | "error" }) => void;
  onClose: () => void;
}

export default function CourseSyllabusMaterialsPanel({ course, onRefresh, onNotify, onClose }: Props) {
  const courseId = course._id || course.id;
  const syllabus: any[] = Array.isArray(course.syllabus) ? course.syllabus : [];
  const materials: any[] = Array.isArray(course.materials) ? course.materials : [];

  const [lessonForm, setLessonForm] = useState({
    lessonNumber: syllabus.length + 1,
    title: "",
    duration: "",
    description: "",
    notes: "",
  });
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);

  const [materialForm, setMaterialForm] = useState({
    title: "",
    type: "NOTES" as "PDF" | "DOCUMENT" | "VIDEO" | "AUDIO" | "LINK" | "NOTES",
    url: "",
    content: "",
    lessonNumber: "" as string | number,
    fileName: "",
    mimeType: "",
    fileData: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...lessonForm,
        lessonNumber: Number(lessonForm.lessonNumber) || 1,
      };
      if (editingLessonId) {
        await courseService.updateLesson(courseId, editingLessonId, payload);
        onNotify({ text: "Syllabus lesson updated.", type: "success" });
        setEditingLessonId(null);
      } else {
        await courseService.addLesson(courseId, payload);
        onNotify({ text: "Syllabus lesson added.", type: "success" });
      }
      setLessonForm({
        lessonNumber: syllabus.length + 2,
        title: "",
        duration: "",
        description: "",
        notes: "",
      });
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to save lesson", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditLesson = (lesson: any) => {
    setEditingLessonId(lesson._id || lesson.id);
    setLessonForm({
      lessonNumber: lesson.lessonNumber || 1,
      title: lesson.title || "",
      duration: lesson.duration || "",
      description: lesson.description || "",
      notes: lesson.notes || "",
    });
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Remove this lesson from the syllabus?")) return;
    try {
      await courseService.deleteLesson(courseId, lessonId);
      onNotify({ text: "Lesson removed from syllabus.", type: "success" });
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to delete lesson", type: "error" });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify({ text: "File exceeds 2MB limit. Please upload a smaller file or provide a resource URL.", type: "error" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setMaterialForm((prev) => ({
        ...prev,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileData: typeof reader.result === "string" ? reader.result : "",
        type: file.type.includes("pdf") ? "PDF" : "DOCUMENT",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialForm.url && !materialForm.content && !materialForm.fileData) {
      onNotify({ text: "Please provide study notes, a resource URL, or upload a file.", type: "error" });
      return;
    }
    setSubmitting(true);
    try {
      const payload: any = {
        title: materialForm.title,
        type: materialForm.type,
        url: materialForm.url || undefined,
        content: materialForm.content || undefined,
        fileName: materialForm.fileName || undefined,
        mimeType: materialForm.mimeType || undefined,
        fileData: materialForm.fileData || undefined,
      };
      if (materialForm.lessonNumber) {
        payload.lessonNumber = Number(materialForm.lessonNumber);
      }
      await courseService.addMaterial(courseId, payload);
      onNotify({ text: "Learning material uploaded to course!", type: "success" });
      setMaterialForm({
        title: "",
        type: "NOTES",
        url: "",
        content: "",
        lessonNumber: "",
        fileName: "",
        mimeType: "",
        fileData: "",
      });
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to upload material", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm("Delete this learning material?")) return;
    try {
      await courseService.deleteMaterial(courseId, materialId);
      onNotify({ text: "Learning material deleted.", type: "success" });
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to delete material", type: "error" });
    }
  };

  return (
    <div className="mt-8 rounded-3xl border-2 border-[#166236]/30 bg-white p-6 sm:p-8 shadow-sm space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e0d4] pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#166236]">
            Course Content &amp; Syllabus Manager
          </span>
          <h3 className="font-serif font-bold text-xl text-[#14241c]">
            {course.code}: {course.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-[#e6e0d4] bg-[#faf8f5] text-xs font-bold text-[#14241c] hover:bg-stone-100 cursor-pointer"
        >
          Close Manager ✕
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Column 1: Syllabus Lessons */}
        <div className="space-y-5">
          <h4 className="font-bold text-sm text-[#14241c] uppercase border-b border-gray-100 pb-2">
            Syllabus Lessons ({syllabus.length})
          </h4>

          <form onSubmit={handleSaveLesson} className="space-y-3 bg-[#faf8f5] p-4 rounded-2xl border border-[#e6e0d4] text-xs">
            <div className="font-bold text-[#166236] uppercase text-[11px]">
              {editingLessonId ? "Edit Syllabus Lesson" : "Add Syllabus Lesson"}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Lesson #</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={lessonForm.lessonNumber}
                  onChange={(e) => setLessonForm({ ...lessonForm, lessonNumber: Number(e.target.value) })}
                  className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-bold"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Duration (Optional)</label>
                <input
                  type="text"
                  value={lessonForm.duration}
                  onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                  placeholder="e.g. 45 mins"
                  className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Lesson Title</label>
              <input
                type="text"
                required
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                placeholder="e.g. Introduction to Makharij al-Huroof"
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Syllabus Description</label>
              <textarea
                rows={2}
                value={lessonForm.description}
                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                placeholder="Topics covered in this lesson..."
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs resize-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Enrolled Student Study Notes (Optional)</label>
              <textarea
                rows={2}
                value={lessonForm.notes}
                onChange={(e) => setLessonForm({ ...lessonForm, notes: e.target.value })}
                placeholder="Notes visible only to enrolled students..."
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-[#166236] text-white rounded-xl py-2.5 font-bold uppercase text-[11px] hover:bg-[#114e2a] cursor-pointer"
              >
                {editingLessonId ? "Update Lesson" : "Add Lesson to Syllabus"}
              </button>
              {editingLessonId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLessonId(null);
                    setLessonForm({ lessonNumber: syllabus.length + 1, title: "", duration: "", description: "", notes: "" });
                  }}
                  className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {syllabus.length === 0 ? (
              <div className="text-xs text-gray-400 py-4 text-center">No lessons added yet.</div>
            ) : (
              syllabus.map((l: any, idx: number) => {
                const lid = l._id || l.id || `l-${idx}`;
                return (
                  <div key={lid} className="p-3 rounded-xl border border-[#e6e0d4] bg-[#faf8f5] flex justify-between items-start gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#14241c]">
                        Lesson {l.lessonNumber}: {l.title}
                      </div>
                      {l.description && <div className="text-[11px] text-gray-600 mt-0.5">{l.description}</div>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditLesson(l)}
                        className="px-2 py-1 rounded-lg bg-white border border-[#e6e0d4] text-[10px] font-bold text-[#166236] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLesson(lid)}
                        className="px-2 py-1 rounded-lg bg-red-50 border border-red-200 text-[10px] font-bold text-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 2: Learning Materials Upload */}
        <div className="space-y-5">
          <h4 className="font-bold text-sm text-[#14241c] uppercase border-b border-gray-100 pb-2">
            Learning Materials ({materials.length})
          </h4>

          <form onSubmit={handleAddMaterial} className="space-y-3 bg-[#faf8f5] p-4 rounded-2xl border border-[#e6e0d4] text-xs">
            <div className="font-bold text-[#166236] uppercase text-[11px]">
              Upload / Add Learning Material
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Material Title</label>
              <input
                type="text"
                required
                value={materialForm.title}
                onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                placeholder="e.g. Tajweed Chart PDF / Week 1 Reading"
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Type</label>
                <select
                  value={materialForm.type}
                  onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value as any })}
                  className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs font-bold"
                >
                  <option value="NOTES">NOTES / TEXT</option>
                  <option value="PDF">PDF</option>
                  <option value="DOCUMENT">DOCUMENT</option>
                  <option value="VIDEO">VIDEO</option>
                  <option value="AUDIO">AUDIO</option>
                  <option value="LINK">EXTERNAL LINK</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Lesson # (Optional)</label>
                <input
                  type="number"
                  min={1}
                  value={materialForm.lessonNumber}
                  onChange={(e) => setMaterialForm({ ...materialForm, lessonNumber: e.target.value })}
                  placeholder="e.g. 1"
                  className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Resource URL (Optional)</label>
              <input
                type="url"
                value={materialForm.url}
                onChange={(e) => setMaterialForm({ ...materialForm, url: e.target.value })}
                placeholder="https://drive.google.com/... or video link"
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Upload File (PDF / Doc up to 2MB)</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                onChange={handleFileSelect}
                className="w-full bg-white border border-gray-200 rounded-xl p-1.5 text-[11px]"
              />
              {materialForm.fileName && (
                <div className="text-[11px] text-[#166236] font-semibold mt-1">
                  Attached: {materialForm.fileName}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Study Notes / Written Content (Optional)</label>
              <textarea
                rows={3}
                value={materialForm.content}
                onChange={(e) => setMaterialForm({ ...materialForm, content: e.target.value })}
                placeholder="Write instructions, summary notes, or practice exercises..."
                className="w-full bg-white border border-gray-200 rounded-xl p-2 text-xs resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#166236] text-white rounded-xl py-2.5 font-bold uppercase text-[11px] hover:bg-[#114e2a] cursor-pointer"
            >
              Upload Material to Course
            </button>
          </form>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {materials.length === 0 ? (
              <div className="text-xs text-gray-400 py-4 text-center">No materials uploaded yet.</div>
            ) : (
              materials.map((m: any, idx: number) => {
                const mid = m.id || m._id || `m-${idx}`;
                return (
                  <div key={mid} className="p-3 rounded-xl border border-[#e6e0d4] bg-[#faf8f5] flex justify-between items-start gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-50 text-[#166236] border border-emerald-200 px-2 py-0.5 rounded-full text-[9px] font-bold">
                          {m.type}
                        </span>
                        <span className="font-bold text-[#14241c]">{m.title}</span>
                      </div>
                      {m.fileName && <div className="text-[11px] text-[#166236] mt-0.5">File: {m.fileName}</div>}
                      {m.url && <div className="text-[11px] text-gray-500 truncate max-w-xs">{m.url}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMaterial(mid)}
                      className="px-2 py-1 rounded-lg bg-red-50 border border-red-200 text-[10px] font-bold text-red-700 cursor-pointer shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
