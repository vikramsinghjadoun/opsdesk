"use client";

import { SlackChannel } from "@/types/slack";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Hash, Search } from "lucide-react";

export function ChannelList({
  channels,
  activeChannelId,
  onSelect,
}: {
  channels: SlackChannel[];
  activeChannelId: string | null;
  onSelect: (channel: SlackChannel) => void;
}) {
  const dms = channels.filter((c) => c.type === "dm");
  const starred = channels.filter((c) => c.type === "channel" && c.starred);
  const other = channels.filter((c) => c.type === "channel" && !c.starred);

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-3 py-3" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12px]"
          style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)" }}
        >
          <Search className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search channels..."
            className="flex-1 bg-transparent outline-none text-[12px]"
            style={{ color: "var(--text-primary)" }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* DMs */}
        <Section label="Direct Messages">
          {dms.map((ch) => (
            <ChannelRow key={ch.id} channel={ch} isActive={activeChannelId === ch.id} onSelect={onSelect} />
          ))}
        </Section>

        {/* Starred channels */}
        <Section label="Starred">
          {starred.map((ch) => (
            <ChannelRow key={ch.id} channel={ch} isActive={activeChannelId === ch.id} onSelect={onSelect} />
          ))}
        </Section>

        {/* Other channels */}
        <Section label="Channels">
          {other.map((ch) => (
            <ChannelRow key={ch.id} channel={ch} isActive={activeChannelId === ch.id} onSelect={onSelect} />
          ))}
        </Section>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function ChannelRow({
  channel,
  isActive,
  onSelect,
}: {
  channel: SlackChannel;
  isActive: boolean;
  onSelect: (ch: SlackChannel) => void;
}) {
  return (
    <button
      onClick={() => onSelect(channel)}
      className="w-full flex items-center gap-2 px-3 py-1.5 text-left transition-all duration-150"
      style={{
        background: isActive ? "var(--bg-hover)" : "transparent",
        borderLeft: isActive ? "2px solid #611f69" : "2px solid transparent",
      }}
    >
      {channel.type === "dm" && channel.avatar ? (
        <UserAvatar initials={channel.avatar.initials} color={channel.avatar.color} size="xs" />
      ) : (
        <Hash className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
      )}
      <span
        className="text-[13px] truncate flex-1"
        style={{
          color: channel.unread > 0 ? "var(--text-primary)" : "var(--text-secondary)",
          fontWeight: channel.unread > 0 ? 600 : 400,
        }}
      >
        {channel.name}
      </span>
      {channel.unread > 0 && (
        <span
          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
          style={{ background: "#611f69" }}
        >
          {channel.unread}
        </span>
      )}
    </button>
  );
}
