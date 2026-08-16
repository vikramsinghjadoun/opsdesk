"use client";

import { useState } from "react";
import { ChannelList } from "@/components/slack/ChannelList";
import { MessageThread } from "@/components/slack/MessageThread";
import { mockChannels, mockMessages } from "@/lib/mock-slack";
import { SlackChannel } from "@/types/slack";

export default function SlackPage() {
  const [activeChannel, setActiveChannel] = useState<SlackChannel>(mockChannels[3]); // #mobile-platform

  const messages = mockMessages[activeChannel.id] || [];

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>Slack</h1>
        <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
          {mockChannels.reduce((sum, c) => sum + c.unread, 0)} unread messages
        </span>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-1 min-h-0">
        {/* Left — Channel list */}
        <div style={{ width: 260, borderRight: "1px solid var(--border-default)" }}>
          <ChannelList
            channels={mockChannels}
            activeChannelId={activeChannel.id}
            onSelect={setActiveChannel}
          />
        </div>

        {/* Right — Messages */}
        <div className="flex-1 min-w-0">
          <MessageThread
            channelName={activeChannel.name}
            messages={messages}
          />
        </div>
      </div>
    </div>
  );
}
