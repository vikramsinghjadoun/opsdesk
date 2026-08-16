import { SlackChannel, SlackMessage } from "@/types/slack";

export const mockChannels: SlackChannel[] = [
  { id: "dm1", name: "Priya Sharma", type: "dm", unread: 3, starred: true, lastMessage: "Can we sync on the API changes?", lastMessageTime: "2:30 PM", avatar: { initials: "PS", color: "#4f8ef7" } },
  { id: "dm2", name: "Dev Kumar", type: "dm", unread: 1, starred: false, lastMessage: "PR is ready for review", lastMessageTime: "1:45 PM", avatar: { initials: "DK", color: "#10b981" } },
  { id: "dm3", name: "Vikram Singh", type: "dm", unread: 0, starred: false, lastMessage: "Thanks!", lastMessageTime: "11:20 AM", avatar: { initials: "VS", color: "#f59e0b" } },
  { id: "c1", name: "mobile-platform", type: "channel", unread: 5, starred: true, lastMessage: "Build #847 passed", lastMessageTime: "3:15 PM" },
  { id: "c2", name: "engineering", type: "channel", unread: 2, starred: true, lastMessage: "Sprint retro at 4 PM", lastMessageTime: "12:00 PM" },
  { id: "c3", name: "devops-alerts", type: "channel", unread: 0, starred: false, lastMessage: "All systems healthy", lastMessageTime: "10:30 AM" },
  { id: "c4", name: "general", type: "channel", unread: 0, starred: false, lastMessage: "Happy Friday!", lastMessageTime: "9:00 AM" },
  { id: "c5", name: "design-system", type: "channel", unread: 1, starred: false, lastMessage: "New color tokens pushed", lastMessageTime: "Yesterday" },
];

export const mockMessages: Record<string, SlackMessage[]> = {
  c1: [
    { id: "m1", author: { name: "CI Bot", initials: "CI", avatarColor: "#10b981" }, content: "Build #847 for mobile-platform passed. All 234 tests green.", timestamp: "3:15 PM", reactions: [{ emoji: "\u2705", count: 3 }] },
    { id: "m2", author: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" }, content: "Great! I'll merge the image optimization PR now.", timestamp: "3:18 PM" },
    { id: "m3", author: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" }, content: "Heads up \u2014 I'm pushing the push notification integration branch for review. Please check when you get a chance.", timestamp: "3:22 PM", reactions: [{ emoji: "\uD83D\uDC40", count: 2 }] },
    { id: "m4", author: { name: "Dev Kumar", initials: "DK", avatarColor: "#10b981" }, content: "On it. Will review after the standup.", timestamp: "3:25 PM" },
    { id: "m5", author: { name: "Vikram Singh", initials: "VS", avatarColor: "#f59e0b" }, content: "@arjun Can we also add retry logic for failed notifications? I saw some edge cases in the APNs docs.", timestamp: "3:30 PM" },
    { id: "m6", author: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" }, content: "Good catch! I'll add exponential backoff in the next commit.", timestamp: "3:32 PM", reactions: [{ emoji: "\uD83D\uDC4D", count: 1 }] },
  ],
  dm1: [
    { id: "d1", author: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" }, content: "Hey, did you see the latest design mockups for the notification center?", timestamp: "2:15 PM" },
    { id: "d2", author: { name: "Arjun Reddy", initials: "AR", avatarColor: "#a855f7" }, content: "Not yet, I'll check them out. Are they in Figma?", timestamp: "2:20 PM" },
    { id: "d3", author: { name: "Priya Sharma", initials: "PS", avatarColor: "#4f8ef7" }, content: "Yes, in the Mobile v3 project. Can we sync on the API changes? I want to make sure we align on the notification payload structure.", timestamp: "2:30 PM" },
  ],
};
