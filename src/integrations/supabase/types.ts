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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      graduates: {
        Row: {
          created_at: string
          department: string
          full_name: string
          graduation_year: string
          id: string
          project_id: string | null
          project_title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: string
          full_name: string
          graduation_year?: string
          id?: string
          project_id?: string | null
          project_title?: string
        }
        Update: {
          created_at?: string
          department?: string
          full_name?: string
          graduation_year?: string
          id?: string
          project_id?: string | null
          project_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "graduates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "managed_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      managed_projects: {
        Row: {
          deleted: boolean
          department: string
          id: string
          people: string
          semester: string
          summary: string
          supervisor: string
          title: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          deleted?: boolean
          department?: string
          id?: string
          people?: string
          semester?: string
          summary?: string
          supervisor?: string
          title?: string
          updated_at?: string
          year?: string
        }
        Update: {
          deleted?: boolean
          department?: string
          id?: string
          people?: string
          semester?: string
          summary?: string
          supervisor?: string
          title?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          author_name: string
          college_name: string
          guide_url: string
          id: string
          introduction: string
          location: string
          platform_name: string
          supervisor_name: string
          university_name: string
          updated_at: string
          welcome_text: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          college_name?: string
          guide_url?: string
          id?: string
          introduction?: string
          location?: string
          platform_name?: string
          supervisor_name?: string
          university_name?: string
          updated_at?: string
          welcome_text?: string
        }
        Update: {
          author_name?: string
          college_name?: string
          guide_url?: string
          id?: string
          introduction?: string
          location?: string
          platform_name?: string
          supervisor_name?: string
          university_name?: string
          updated_at?: string
          welcome_text?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          department: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: string
          display_name?: string
          id: string
        }
        Update: {
          created_at?: string
          department?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      project_documents: {
        Row: {
          created_at: string
          id: string
          mime: string
          name: string
          path: string
          project_id: string
          size: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mime?: string
          name: string
          path: string
          project_id: string
          size?: number
        }
        Update: {
          created_at?: string
          id?: string
          mime?: string
          name?: string
          path?: string
          project_id?: string
          size?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "managed_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_files: {
        Row: {
          created_at: string
          id: string
          is_guide: boolean
          mime: string
          name: string
          path: string
          size: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_guide?: boolean
          mime?: string
          name: string
          path: string
          size?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_guide?: boolean
          mime?: string
          name?: string
          path?: string
          size?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          supervisor_position: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          supervisor_position?: string
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          supervisor_position?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      canonical_department: { Args: { value: string }; Returns: string }
      catalog_statistics: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      import_project_catalog: { Args: { _groups: Json }; Returns: Json }
      list_supervisors: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          email: string
          is_admin: boolean
          supervisor_position: string
          user_id: string
        }[]
      }
      remove_supervisor: { Args: { _user_id: string }; Returns: undefined }
      set_supervisor_admin: {
        Args: { _grant: boolean; _user_id: string }
        Returns: undefined
      }
      set_supervisor_position: {
        Args: { _position: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "supervisor"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "supervisor"],
    },
  },
} as const
