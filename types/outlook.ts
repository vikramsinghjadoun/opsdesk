export interface OutlookEmail {
  id: string;
  from: { name: string; email: string; initials: string; avatarColor: string };
  to: string[];
  subject: string;
  preview: string;
  body: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  folder: string;
  hasAttachments: boolean;
}

export interface OutlookFolder {
  id: string;
  name: string;
  icon: string;
  unread: number;
}
