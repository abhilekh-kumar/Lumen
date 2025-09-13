// This file defines the structure for a student's data.
// It will be the single source of truth for all components.

export interface StudentData {
  // The image can be a File object (from upload) or a string (from a database URL).
  image: File | string | null;
  name: string;
  grade: string;
  board: string;
}
