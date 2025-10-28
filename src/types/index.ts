import { Timestamp } from 'firebase/firestore';

export type CaptionResult = {
  id: string;
  imageUrl: string;
  imageStoragePath: string;
  imageHint: string;
  initialCaption: string;
  emotionalCaption: string;
  imageGenerationPrompt: string;
  createdAt: Date | Timestamp;
  userId: string;
};

export type UserProfile = {
  id: string;
  fullName: string;
  username: string;
  email: string;
};
