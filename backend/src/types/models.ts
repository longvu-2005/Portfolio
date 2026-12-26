export interface User {
  Id: number;
  Username: string;
  PasswordHash: string;
  FullName: string;
  CreatedAt: Date;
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
  CategoryName?: string;
  CategorySlug?: string;
  EventYear: number | null;
  EventDate: Date | string | null;
  Location: string | null;
  IsShowreel: boolean;
  IsFeatured: boolean;
  LikeCount: number;
  CreatedAt: Date;
  UpdatedAt: Date;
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
  CreatedAt: Date;
}

export interface GuestbookEntry {
  Id: number;
  AuthorName: string;
  Message: string;
  IsApproved: boolean;
  CreatedAt: Date;
}

export interface JwtPayload {
  userId: number;
  username: string;
  fullName: string;
}
