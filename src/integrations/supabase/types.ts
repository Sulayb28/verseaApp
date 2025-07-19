export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      books: {
        Row: {
          created_at: string
          display_name: string
          id: string
          name: string
          order_index: number
          religious_text_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          name: string
          order_index: number
          religious_text_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          name?: string
          order_index?: number
          religious_text_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_religious_text_id_fkey"
            columns: ["religious_text_id"]
            isOneToOne: false
            referencedRelation: "religious_texts"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_requests: {
        Row: {
          created_at: string
          id: string
          recipient_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          recipient_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          created_at: string
          id: string
          user1_id: string
          user2_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user1_id: string
          user2_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user1_id?: string
          user2_id?: string
        }
        Relationships: []
      }
      lessons: {
        Row: {
          book_id: string
          created_at: string
          description: string | null
          difficulty: Database["public"]["Enums"]["lesson_difficulty"]
          id: string
          is_unlocked_by_default: boolean
          order_index: number
          title: string
          xp_reward: number
        }
        Insert: {
          book_id: string
          created_at?: string
          description?: string | null
          difficulty?: Database["public"]["Enums"]["lesson_difficulty"]
          id?: string
          is_unlocked_by_default?: boolean
          order_index: number
          title: string
          xp_reward?: number
        }
        Update: {
          book_id?: string
          created_at?: string
          description?: string | null
          difficulty?: Database["public"]["Enums"]["lesson_difficulty"]
          id?: string
          is_unlocked_by_default?: boolean
          order_index?: number
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "lessons_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          current_lesson_id: string | null
          display_name: string | null
          id: string
          last_practice_date: string | null
          level: number
          preferred_religious_text:
            | Database["public"]["Enums"]["religious_text"]
            | null
          streak_count: number
          total_xp: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_lesson_id?: string | null
          display_name?: string | null
          id?: string
          last_practice_date?: string | null
          level?: number
          preferred_religious_text?:
            | Database["public"]["Enums"]["religious_text"]
            | null
          streak_count?: number
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_lesson_id?: string | null
          display_name?: string | null
          id?: string
          last_practice_date?: string | null
          level?: number
          preferred_religious_text?:
            | Database["public"]["Enums"]["religious_text"]
            | null
          streak_count?: number
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_current_lesson_id_fkey"
            columns: ["current_lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      religious_texts: {
        Row: {
          created_at: string
          description: string | null
          display_name: string
          id: string
          name: Database["public"]["Enums"]["religious_text"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_name: string
          id?: string
          name: Database["public"]["Enums"]["religious_text"]
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string
          id?: string
          name?: Database["public"]["Enums"]["religious_text"]
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achieved_at: string
          achievement_type: string
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          achieved_at?: string
          achievement_type: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          achieved_at?: string
          achievement_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      user_lesson_progress: {
        Row: {
          attempts: number
          completion_date: string | null
          created_at: string
          current_verse_index: number | null
          id: string
          is_completed: boolean
          lesson_id: string
          practice_sessions: number | null
          score: number | null
          total_time_spent: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          attempts?: number
          completion_date?: string | null
          created_at?: string
          current_verse_index?: number | null
          id?: string
          is_completed?: boolean
          lesson_id: string
          practice_sessions?: number | null
          score?: number | null
          total_time_spent?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          completion_date?: string | null
          created_at?: string
          current_verse_index?: number | null
          id?: string
          is_completed?: boolean
          lesson_id?: string
          practice_sessions?: number | null
          score?: number | null
          total_time_spent?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      verses: {
        Row: {
          created_at: string
          id: string
          lesson_id: string
          order_index: number
          phonetic: string | null
          reference: string
          text: string
          translation: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          lesson_id: string
          order_index: number
          phonetic?: string | null
          reference: string
          text: string
          translation?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string
          order_index?: number
          phonetic?: string | null
          reference?: string
          text?: string
          translation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verses_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_practice_sessions: {
        Row: {
          accuracy_score: number | null
          created_at: string
          duration_seconds: number | null
          id: string
          recorded_text: string | null
          status: Database["public"]["Enums"]["practice_status"]
          user_id: string
          verse_id: string
        }
        Insert: {
          accuracy_score?: number | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          recorded_text?: string | null
          status?: Database["public"]["Enums"]["practice_status"]
          user_id: string
          verse_id: string
        }
        Update: {
          accuracy_score?: number | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          recorded_text?: string | null
          status?: Database["public"]["Enums"]["practice_status"]
          user_id?: string
          verse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voice_practice_sessions_verse_id_fkey"
            columns: ["verse_id"]
            isOneToOne: false
            referencedRelation: "verses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      lesson_difficulty: "beginner" | "intermediate" | "advanced"
      practice_status: "pending" | "completed" | "failed"
      religious_text: "bible" | "quran" | "torah"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      lesson_difficulty: ["beginner", "intermediate", "advanced"],
      practice_status: ["pending", "completed", "failed"],
      religious_text: ["bible", "quran", "torah"],
    },
  },
} as const
