export interface TeamsMeeting {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  attendees: { name: string; initials: string; avatarColor: string }[];
  joinUrl: string;
  isOngoing: boolean;
}

export interface TeamsChat {
  id: string;
  name: string;
  isGroup: boolean;
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
  participants: { name: string; initials: string; avatarColor: string }[];
}

export interface TeamsChannelPost {
  id: string;
  author: { name: string; initials: string; avatarColor: string };
  content: string;
  timestamp: string;
  replies: number;
}
