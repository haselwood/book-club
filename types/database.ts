export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      suggestions: {
        Row: {
          id: string;
          title: string;
          author: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          author?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          author?: string | null;
          created_at?: string;
        };
      };
      book_picks: {
        Row: {
          id: string;
          title: string;
          author: string | null;
          picked_at: string;
          source: "random" | "manual";
        };
        Insert: {
          id?: string;
          title: string;
          author?: string | null;
          picked_at?: string;
          source: "random" | "manual";
        };
        Update: {
          id?: string;
          title?: string;
          author?: string | null;
          picked_at?: string;
          source?: "random" | "manual";
        };
      };
    };
  };
}
