"use client";

import { useState } from "react";
import { studentService } from "@/lib/api";

interface Props {
  users: any[];
  courses: any[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { text: string; type: "success" | "error" }) => void;
}

export default function UsersManagerPanel({ users, courses, onRefresh, onNotify }: Props) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT" as "STUDENT" | "ADMIN",
    phone: "",
    courseId: "",
  });

  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await studentService.createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone || undefined,
        courseId: form.role === "STUDENT" && form.courseId ? form.courseId : undefined,
      });
      onNotify({
        text: `${form.role} account created successfully${form.courseId && form.role === "STUDENT" ? " and enrolled in course!" : "!"}`,
        type: "success",
      });
      setForm({ name: "", email: "", password: "", role: "STUDENT", phone: "", courseId: "" });
      await onRefresh();
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to create user account", type: "error" });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTargetId) return;
    try {
      await studentService.resetUserPassword(resetTargetId, resetPasswordVal);
      onNotify({ text: "User password reset successfully.", type: "success" });
      setResetTargetId(null);
      setResetPasswordVal("");
    } catch (err: any) {
      onNotify({ text: err.message || "Failed to reset user password", type: "error" });
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 font-sans">
      <div className="lg:col-span-5 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
        <h2 className="font-bold text-base text-[#14241c] uppercase mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#166236]"></span>
          Create User Account Manually
        </h2>

        <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Abdullah Al-Mansoor"
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.com"
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Account Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as any })}
                className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Phone (Optional)</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+966..."
                className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Initial Password</label>
            <input
              type="text"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-mono"
            />
          </div>

          {form.role === "STUDENT" && (
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">
                Auto-Enroll in Course (Optional)
              </label>
              <select
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                className="w-full bg-[#faf8f5] border border-[#e6e0d4] rounded-xl p-2.5 font-bold"
              >
                <option value="">-- Do not enroll yet --</option>
                {courses.map((c: any, idx: number) => (
                  <option key={c._id || c.id || idx} value={c._id || c.id}>
                    {c.code} - {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#166236] text-white rounded-xl py-3 font-bold text-xs uppercase hover:bg-[#114e2a] transition-all cursor-pointer"
          >
            Create User Account
          </button>
        </form>
      </div>

      {/* Existing Users List */}
      <div className="lg:col-span-7 rounded-3xl border border-[#e6e0d4] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <h2 className="font-bold text-base text-[#14241c] uppercase">
            Registered Accounts ({users.length})
          </h2>
        </div>

        <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1 text-xs">
          {users.length === 0 ? (
            <div className="py-8 text-center text-gray-400">No user accounts found.</div>
          ) : (
            users.map((u: any) => {
              const uid = u.id || u._id;
              return (
                <div key={uid} className="p-3.5 rounded-2xl border border-[#e6e0d4] bg-[#faf8f5] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#14241c]">{u.name}</div>
                      <div className="text-[11px] text-gray-500">
                        {u.email} {u.phone ? `• ${u.phone}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          u.role === "ADMIN"
                            ? "bg-[#14241c] text-white"
                            : "bg-emerald-50 text-[#166236] border border-emerald-200"
                        }`}
                      >
                        {u.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setResetTargetId(resetTargetId === uid ? null : uid);
                          setResetPasswordVal("");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#e6e0d4] text-[#166236] text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Set Password
                      </button>
                    </div>
                  </div>

                  {resetTargetId === uid && (
                    <form onSubmit={handleResetPassword} className="flex gap-2 pt-1">
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={resetPasswordVal}
                        onChange={(e) => setResetPasswordVal(e.target.value)}
                        placeholder="New password (min 6 chars)"
                        className="flex-1 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="bg-[#166236] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Save
                      </button>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
