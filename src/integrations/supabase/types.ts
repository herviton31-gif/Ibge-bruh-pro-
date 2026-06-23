export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      answers: {
        Row: {
          acertou: boolean
          created_at: string
          id: string
          question_id: string
          resposta: string
          user_id: string
        }
        Insert: {
          acertou: boolean
          created_at?: string
          id?: string
          question_id: string
          resposta: string
          user_id: string
        }
        Update: {
          acertou?: boolean
          created_at?: string
          id?: string
          question_id?: string
          resposta?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          question_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      module_attempts: {
        Row: {
          answers: Json
          correct_count: number
          created_at: string
          duration_seconds: number | null
          excellence: boolean
          id: string
          passed: boolean
          score: number
          topic_id: string
          total_questions: number
          user_id: string
        }
        Insert: {
          answers?: Json
          correct_count: number
          created_at?: string
          duration_seconds?: number | null
          excellence?: boolean
          id?: string
          passed: boolean
          score: number
          topic_id: string
          total_questions: number
          user_id: string
        }
        Update: {
          answers?: Json
          correct_count?: number
          created_at?: string
          duration_seconds?: number | null
          excellence?: boolean
          id?: string
          passed?: boolean
          score?: number
          topic_id?: string
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_attempts_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      module_progress: {
        Row: {
          attempts_count: number
          best_score: number
          completed_at: string | null
          created_at: string
          excellence: boolean
          id: string
          status: string
          topic_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attempts_count?: number
          best_score?: number
          completed_at?: string | null
          created_at?: string
          excellence?: boolean
          id?: string
          status?: string
          topic_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts_count?: number
          best_score?: number
          completed_at?: string | null
          created_at?: string
          excellence?: boolean
          id?: string
          status?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_progress_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_days: {
        Row: {
          concluido_em: string | null
          dia: number
          id: string
          informatica: boolean
          matematica: boolean
          portugues: boolean
          questoes: boolean
          user_id: string
          videoaula: boolean
        }
        Insert: {
          concluido_em?: string | null
          dia: number
          id?: string
          informatica?: boolean
          matematica?: boolean
          portugues?: boolean
          questoes?: boolean
          user_id: string
          videoaula?: boolean
        }
        Update: {
          concluido_em?: string | null
          dia?: number
          id?: string
          informatica?: boolean
          matematica?: boolean
          portugues?: boolean
          questoes?: boolean
          user_id?: string
          videoaula?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cargo_alvo: Database["public"]["Enums"]["cargo_tipo"] | null
          created_at: string
          id: string
          nivel: number
          nome: string | null
          share_ranking: boolean
          streak: number
          ultimo_estudo: string | null
          updated_at: string
          xp: number
        }
        Insert: {
          avatar_url?: string | null
          cargo_alvo?: Database["public"]["Enums"]["cargo_tipo"] | null
          created_at?: string
          id: string
          nivel?: number
          nome?: string | null
          share_ranking?: boolean
          streak?: number
          ultimo_estudo?: string | null
          updated_at?: string
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          cargo_alvo?: Database["public"]["Enums"]["cargo_tipo"] | null
          created_at?: string
          id?: string
          nivel?: number
          nome?: string | null
          share_ranking?: boolean
          streak?: number
          ultimo_estudo?: string | null
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      questions: {
        Row: {
          alt_a: string
          alt_b: string
          alt_c: string
          alt_d: string
          alt_e: string | null
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          correta: string
          created_at: string
          dificuldade: Database["public"]["Enums"]["dificuldade"]
          enunciado: string
          explicacao: string | null
          id: string
          subject_id: string
          topic_id: string | null
        }
        Insert: {
          alt_a: string
          alt_b: string
          alt_c: string
          alt_d: string
          alt_e?: string | null
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          correta: string
          created_at?: string
          dificuldade?: Database["public"]["Enums"]["dificuldade"]
          enunciado: string
          explicacao?: string | null
          id?: string
          subject_id: string
          topic_id?: string | null
        }
        Update: {
          alt_a?: string
          alt_b?: string
          alt_c?: string
          alt_d?: string
          alt_e?: string | null
          cargo?: Database["public"]["Enums"]["cargo_tipo"]
          correta?: string
          created_at?: string
          dificuldade?: Database["public"]["Enums"]["dificuldade"]
          enunciado?: string
          explicacao?: string | null
          id?: string
          subject_id?: string
          topic_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      simulado_attempts: {
        Row: {
          acertos: number
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          concluido: boolean
          created_at: string
          detalhes: Json | null
          id: string
          tempo_segundos: number | null
          total_questoes: number
          user_id: string
        }
        Insert: {
          acertos?: number
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          concluido?: boolean
          created_at?: string
          detalhes?: Json | null
          id?: string
          tempo_segundos?: number | null
          total_questoes: number
          user_id: string
        }
        Update: {
          acertos?: number
          cargo?: Database["public"]["Enums"]["cargo_tipo"]
          concluido?: boolean
          created_at?: string
          detalhes?: Json | null
          id?: string
          tempo_segundos?: number | null
          total_questoes?: number
          user_id?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          created_at: string
          data: string
          id: string
          minutos: number
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: string
          id?: string
          minutos?: number
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          minutos?: number
          user_id?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          created_at: string
          icone: string | null
          id: string
          nome: string
          ordem: number
          slug: string
        }
        Insert: {
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          created_at?: string
          icone?: string | null
          id?: string
          nome: string
          ordem?: number
          slug: string
        }
        Update: {
          cargo?: Database["public"]["Enums"]["cargo_tipo"]
          created_at?: string
          icone?: string | null
          id?: string
          nome?: string
          ordem?: number
          slug?: string
        }
        Relationships: []
      }
      topics: {
        Row: {
          conteudo: string | null
          created_at: string
          id: string
          nome: string
          ordem: number
          resumo: string | null
          subject_id: string
          video_url: string | null
        }
        Insert: {
          conteudo?: string | null
          created_at?: string
          id?: string
          nome: string
          ordem?: number
          resumo?: string | null
          subject_id: string
          video_url?: string | null
        }
        Update: {
          conteudo?: string | null
          created_at?: string
          id?: string
          nome?: string
          ordem?: number
          resumo?: string | null
          subject_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "topics_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          created_at: string
          duracao_min: number | null
          id: string
          professor: string | null
          subject_id: string | null
          titulo: string
          youtube_id: string
        }
        Insert: {
          cargo: Database["public"]["Enums"]["cargo_tipo"]
          created_at?: string
          duracao_min?: number | null
          id?: string
          professor?: string | null
          subject_id?: string | null
          titulo: string
          youtube_id: string
        }
        Update: {
          cargo?: Database["public"]["Enums"]["cargo_tipo"]
          created_at?: string
          duracao_min?: number | null
          id?: string
          professor?: string | null
          subject_id?: string | null
          titulo?: string
          youtube_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_global_stats: { Args: never; Returns: Json }
      admin_list_members: {
        Args: never
        Returns: {
          active: boolean
          cargo_alvo: string
          completed: number
          created_at: string
          email: string
          id: string
          nivel: number
          nome: string
          progress_pct: number
          streak: number
          total_modules: number
          ultimo_estudo: string
        }[]
      }
      complete_module_no_quiz: { Args: { p_topic_id: string }; Returns: Json }
      get_ranking: {
        Args: { p_limit?: number }
        Returns: {
          avatar_url: string
          completed: number
          excellence: number
          nome: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      module_is_unlocked: {
        Args: { p_topic_id: string; p_user: string }
        Returns: boolean
      }
      submit_module_quiz:
        | { Args: { p_answers: Json; p_topic_id: string }; Returns: Json }
        | {
            Args: {
              p_answers: Json
              p_duration_seconds?: number
              p_topic_id: string
            }
            Returns: Json
          }
    }
    Enums: {
      app_role: "admin" | "user"
      cargo_tipo: "ACS" | "ACI" | "AMBOS"
      dificuldade: "facil" | "medio" | "dificil"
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
      app_role: ["admin", "user"],
      cargo_tipo: ["ACS", "ACI", "AMBOS"],
      dificuldade: ["facil", "medio", "dificil"],
    },
  },
} as const
