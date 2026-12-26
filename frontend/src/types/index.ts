export interface User {
  id: number;
  username: string;
  fullName: string;
}

export interface Category {
  Id: number;
  Name: string;
  Slug: string;
}

export interface Project {
  Id: number;
  Title: string;
  Description: string | null;
  ImageUrl: string;
  MediaType: 'image' | 'video';
  ProjectLink: string | null;
  CategoryId: number;
  CategoryName: string;
  CategorySlug: string;
  EventYear: number | null;
  EventDate: string | null;
  Location: string | null;
  IsShowreel: boolean;
  IsFeatured: boolean;
  LikeCount: number;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface TimelineItem {
  Id: number;
  Period: string;
  Title: string;
  Organization: string;
  Description: string | null;
  Skills: string | null;
  ItemType: string;
  DisplayOrder: number;
  CreatedAt: string;
}

export interface GuestbookEntry {
  Id: number;
  AuthorName: string;
  Message: string;
  IsApproved: boolean;
  CreatedAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
