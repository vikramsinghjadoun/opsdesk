import { TeamsMeeting, TeamsChat, TeamsChannelPost } from "@/types/teams";

export const mockMeetings: TeamsMeeting[] = [
  {
    id: "m1",
    title: "Daily Standup",
    startTime: "09:30",
    endTime: "09:45",
    attendees: [
      { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
      { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
      { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
      { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
    ],
    joinUrl: "#",
    isOngoing: false,
  },
  {
    id: "m2",
    title: "Sprint 42 Planning",
    startTime: "11:00",
    endTime: "12:00",
    attendees: [
      { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
      { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
      { name: "Neha Patel", initials: "NP", avatarColor: "#ec4899" },
    ],
    joinUrl: "#",
    isOngoing: false,
  },
  {
    id: "m3",
    title: "Architecture Review - Push Notifications",
    startTime: "14:00",
    endTime: "15:00",
    attendees: [
      { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
      { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
      { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
    ],
    joinUrl: "#",
    isOngoing: true,
  },
  {
    id: "m4",
    title: "Sprint 42 Retrospective",
    startTime: "16:00",
    endTime: "17:00",
    attendees: [
      { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" },
      { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
      { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
      { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
      { name: "Neha Patel", initials: "NP", avatarColor: "#ec4899" },
      { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
    ],
    joinUrl: "#",
    isOngoing: false,
  },
];

export const mockChats: TeamsChat[] = [
  {
    id: "tc1",
    name: "Priya Sharma",
    isGroup: false,
    lastMessage: "Let's discuss the notification payload format",
    lastMessageTime: "2:45 PM",
    unread: 2,
    participants: [{ name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" }],
  },
  {
    id: "tc2",
    name: "Mobile Team",
    isGroup: true,
    lastMessage: "Build is green, ready to merge",
    lastMessageTime: "1:30 PM",
    unread: 0,
    participants: [
      { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" },
      { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
    ],
  },
  {
    id: "tc3",
    name: "Dev Kumar",
    isGroup: false,
    lastMessage: "WebSocket fix is ready",
    lastMessageTime: "11:00 AM",
    unread: 1,
    participants: [{ name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" }],
  },
];

export const mockChannelPosts: TeamsChannelPost[] = [
  {
    id: "p1",
    author: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" },
    content: "Sprint 42 planning doc is ready. Please review before tomorrow's session.",
    timestamp: "10:30 AM",
    replies: 4,
  },
  {
    id: "p2",
    author: { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" },
    content: "Monitoring dashboards PR is up for review. Added p99 latency panels as requested.",
    timestamp: "11:45 AM",
    replies: 2,
  },
  {
    id: "p3",
    author: { name: "Rahul Gupta", initials: "RG", avatarColor: "#ef4444" },
    content: "Redis cluster is provisioned. We can start the rate limiting integration on Tuesday.",
    timestamp: "12:15 PM",
    replies: 1,
  },
];
