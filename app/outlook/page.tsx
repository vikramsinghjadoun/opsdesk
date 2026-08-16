"use client";

import { useState } from "react";
import { mockFolders, mockEmails } from "@/lib/mock-outlook";
import { OutlookEmail } from "@/types/outlook";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  Inbox, Send, FileEdit, Star, Archive, Reply, ReplyAll, Forward,
  Trash2, Paperclip, Edit3,
} from "lucide-react";

const folderIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  inbox: Inbox, send: Send, "file-edit": FileEdit, star: Star, archive: Archive,
};

export default function OutlookPage() {
  const [activeFolder, setActiveFolder] = useState("inbox");
  const [selectedEmail, setSelectedEmail] = useState<OutlookEmail | null>(mockEmails[0]);
  const [showCompose, setShowCompose] = useState(false);

  const emails = mockEmails.filter((e) => e.folder === activeFolder);

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <div className="flex items-center gap-3">
          <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>Outlook</h1>
          <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
            {mockFolders[0].unread} unread
          </span>
        </div>
        <button
          onClick={() => setShowCompose(!showCompose)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-white"
          style={{ background: "var(--accent-blue)" }}
        >
          <Edit3 className="w-3.5 h-3.5" />
          Compose
        </button>
      </div>

      {/* 3-pane layout */}
      <div className="flex flex-1 min-h-0">
        {/* Folder sidebar */}
        <div className="w-48 shrink-0" style={{ borderRight: "1px solid var(--border-default)" }}>
          <div className="py-2">
            {mockFolders.map((folder) => {
              const Icon = folderIcons[folder.icon] || Inbox;
              return (
                <button
                  key={folder.id}
                  onClick={() => { setActiveFolder(folder.id); setSelectedEmail(null); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-all duration-150"
                  style={{
                    background: activeFolder === folder.id ? "var(--bg-hover)" : "transparent",
                    borderLeft: activeFolder === folder.id ? "2px solid var(--accent-blue)" : "2px solid transparent",
                    color: activeFolder === folder.id ? "var(--accent-blue)" : "var(--text-secondary)",
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[13px] font-medium flex-1">{folder.name}</span>
                  {folder.unread > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: "var(--accent-blue)" }}>
                      {folder.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Email list */}
        <div className="w-80 shrink-0 overflow-y-auto" style={{ borderRight: "1px solid var(--border-default)" }}>
          {emails.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-[13px]" style={{ color: "var(--text-muted)" }}>
              No emails
            </div>
          ) : (
            emails.map((email) => (
              <button
                key={email.id}
                onClick={() => setSelectedEmail(email)}
                className="w-full text-left px-3 py-3 transition-all duration-150"
                style={{
                  background: selectedEmail?.id === email.id ? "var(--bg-hover)" : "transparent",
                  borderBottom: "1px solid var(--border-default)",
                  borderLeft: selectedEmail?.id === email.id ? "2px solid var(--accent-blue)" : "2px solid transparent",
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  {!email.isRead && (
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--accent-blue)" }} />
                  )}
                  <span
                    className="text-[13px] truncate flex-1"
                    style={{
                      color: "var(--text-primary)",
                      fontWeight: email.isRead ? 400 : 600,
                    }}
                  >
                    {email.from.name}
                  </span>
                  <span className="text-[10px] shrink-0" style={{ color: "var(--text-muted)" }}>
                    {new Date(email.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="text-[12px] font-medium truncate mb-0.5" style={{ color: "var(--text-primary)" }}>
                  {email.subject}
                </p>
                <p className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
                  {email.preview}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {email.isStarred && <Star className="w-3 h-3" style={{ color: "#f59e0b", fill: "#f59e0b" }} />}
                  {email.hasAttachments && <Paperclip className="w-3 h-3" style={{ color: "var(--text-muted)" }} />}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Email reader */}
        <div className="flex-1 min-w-0 overflow-y-auto">
          {selectedEmail ? (
            <div className="p-5">
              {/* Actions bar */}
              <div className="flex items-center gap-2 mb-4">
                {[
                  { icon: Reply, label: "Reply" },
                  { icon: ReplyAll, label: "Reply All" },
                  { icon: Forward, label: "Forward" },
                  { icon: Archive, label: "Archive" },
                  { icon: Trash2, label: "Delete" },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors"
                    style={{ color: "var(--text-secondary)", border: "1px solid var(--border-default)" }}
                    title={label}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Email header */}
              <div className="flex items-start gap-3 mb-4">
                <UserAvatar initials={selectedEmail.from.initials} color={selectedEmail.from.avatarColor} size="md" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                      {selectedEmail.from.name}
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {selectedEmail.from.email}
                    </span>
                  </div>
                  <h2 className="text-[16px] font-bold mt-1" style={{ color: "var(--text-primary)" }}>
                    {selectedEmail.subject}
                  </h2>
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {new Date(selectedEmail.date).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Email body */}
              <div
                className="text-[14px] leading-relaxed whitespace-pre-wrap"
                style={{ color: "var(--text-secondary)" }}
              >
                {selectedEmail.body}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[13px]" style={{ color: "var(--text-muted)" }}>
              Select an email to read
            </div>
          )}
        </div>
      </div>

      {/* Compose modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowCompose(false)} />
          <div className="relative w-full max-w-lg rounded-xl p-5 shadow-2xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
            <h3 className="text-[16px] font-bold mb-4" style={{ color: "var(--text-primary)" }}>New Email</h3>
            <div className="flex flex-col gap-3">
              <input placeholder="To" className="px-3 py-2 rounded-lg text-[13px] outline-none" style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)", color: "var(--text-primary)" }} />
              <input placeholder="Subject" className="px-3 py-2 rounded-lg text-[13px] outline-none" style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)", color: "var(--text-primary)" }} />
              <textarea placeholder="Write your email..." rows={6} className="px-3 py-2 rounded-lg text-[13px] outline-none resize-none" style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)", color: "var(--text-primary)" }} />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowCompose(false)} className="px-4 py-2 rounded-lg text-[13px]" style={{ color: "var(--text-secondary)" }}>Cancel</button>
                <button className="px-4 py-2 rounded-lg text-[13px] font-medium text-white" style={{ background: "var(--accent-blue)" }}>Send</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
