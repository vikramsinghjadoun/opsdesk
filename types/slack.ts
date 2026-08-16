export interface SlackChannel {
  id: string;
  name: string;
  type: "channel" | "dm";
  unread: number;
  starred: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  avatar?: { initials: string; color: string };
}

export interface SlackMessage {
  id: string;
  author: { name: string; initials: string; avatarColor: string };
  content: string;
  timestamp: string;
  reactions?: { emoji: string; count: number }[];
  isThread?: boolean;
}
