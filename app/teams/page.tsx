"use client";

import { useState } from "react";
import { mockMeetings, mockChats, mockChannelPosts } from "@/lib/mock-teams";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Video, Clock, MessageSquare, Users, ExternalLink, Hash } from "lucide-react";

type TeamsTab = "chat" | "meetings" | "channels";

export default function TeamsPage() {
  const [activeTab, setActiveTab] = useState<TeamsTab>("meetings");

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>Teams</h1>
        <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
          {mockMeetings.length} meetings today
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-5 py-2 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        {([
          { key: "chat" as TeamsTab, label: "Chat", icon: MessageSquare },
          { key: "meetings" as TeamsTab, label: "Meetings", icon: Video },
          { key: "channels" as TeamsTab, label: "Channels", icon: Users },
        ]).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150"
            style={{
              background: activeTab === key ? "#5059c9" : "transparent",
              color: activeTab === key ? "#ffffff" : "var(--text-secondary)",
            }}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === "meetings" && <MeetingsTab />}
        {activeTab === "chat" && <ChatTab />}
        {activeTab === "channels" && <ChannelsTab />}
      </div>
    </div>
  );
}

function MeetingsTab() {
  return (
    <div className="max-w-2xl">
      <h3 className="text-[12px] font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
        Today&apos;s Schedule
      </h3>
      <div className="flex flex-col gap-3">
        {mockMeetings.map((meeting) => (
          <div
            key={meeting.id}
            className="rounded-xl p-4 transition-all duration-150"
            style={{
              background: "var(--bg-card)",
              border: meeting.isOngoing ? "1px solid #5059c9" : "1px solid var(--border-default)",
              boxShadow: meeting.isOngoing ? "0 0 15px rgba(80, 89, 201, 0.2)" : "none",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {meeting.isOngoing && (
                  <span className="w-2 h-2 rounded-full pulse-dot" style={{ background: "#ef4444" }} />
                )}
                <h4 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                  {meeting.title}
                </h4>
              </div>
              {meeting.isOngoing ? (
                <a
                  href={meeting.joinUrl}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-white"
                  style={{ background: "#5059c9" }}
                >
                  <Video className="w-3.5 h-3.5" />
                  Join
                </a>
              ) : (
                <a href={meeting.joinUrl} style={{ color: "var(--text-muted)" }}>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center gap-1 text-[12px]" style={{ color: "var(--text-secondary)" }}>
                <Clock className="w-3 h-3" />
                {meeting.startTime} - {meeting.endTime}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex -space-x-1.5">
                {meeting.attendees.slice(0, 4).map((a) => (
                  <UserAvatar key={a.name} initials={a.initials} color={a.avatarColor} size="xs" />
                ))}
              </div>
              {meeting.attendees.length > 4 && (
                <span className="text-[10px] ml-1" style={{ color: "var(--text-muted)" }}>
                  +{meeting.attendees.length - 4}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatTab() {
  return (
    <div className="max-w-2xl">
      <div className="flex flex-col gap-1">
        {mockChats.map((chat) => (
          <div
            key={chat.id}
            className="flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-150"
            style={{ border: "1px solid transparent" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-hover)";
              e.currentTarget.style.borderColor = "var(--border-default)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "transparent";
            }}
          >
            {chat.isGroup ? (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "#5059c9" }}>
                <Users className="w-4 h-4 text-white" />
              </div>
            ) : (
              <UserAvatar initials={chat.participants[0].initials} color={chat.participants[0].avatarColor} size="md" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                  {chat.name}
                </span>
                <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {chat.lastMessageTime}
                </span>
              </div>
              <p className="text-[12px] truncate" style={{ color: "var(--text-secondary)" }}>
                {chat.lastMessage}
              </p>
            </div>
            {chat.unread > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: "#5059c9" }}>
                {chat.unread}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChannelsTab() {
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2 mb-4">
        <Hash className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Engineering General
        </h3>
      </div>
      <div className="flex flex-col gap-3">
        {mockChannelPosts.map((post) => (
          <div
            key={post.id}
            className="rounded-lg p-4"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <UserAvatar initials={post.author.initials} color={post.author.avatarColor} size="sm" />
              <span className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                {post.author.name}
              </span>
              <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                {post.timestamp}
              </span>
            </div>
            <p className="text-[13px] leading-relaxed mb-2" style={{ color: "var(--text-secondary)" }}>
              {post.content}
            </p>
            <div className="flex items-center gap-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <MessageSquare className="w-3 h-3" />
              {post.replies} {post.replies === 1 ? "reply" : "replies"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
