export interface NewReview {
  authorName: string | null;
  email: string;
  phone: string | null;
  ownedSince: string;
  repottedAt: string;
  rating: number | null;
  careDifficulty: number | null;
  comment: string;
  agree: boolean;
}
 