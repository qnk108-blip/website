export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          actor_email: string;
          action: string;
          table_name: string;
          record_id: string;
          record_label: string;
          old_value: Json | null;
          new_value: Json | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          actor_id?: string | null;
          actor_email: string;
          action: string;
          table_name: string;
          record_id: string;
          record_label?: string;
          old_value?: Json | null;
          new_value?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          actor_id?: string | null;
          actor_email?: string;
          action?: string;
          table_name?: string;
          record_id?: string;
          record_label?: string;
          old_value?: Json | null;
          new_value?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      login_logs: {
        Row: {
          id: number;
          email: string;
          user_id: string | null;
          success: boolean;
          failure_reason: string | null;
          method: string;
          ip: string | null;
          user_agent: string | null;
          device: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          email: string;
          user_id?: string | null;
          success: boolean;
          failure_reason?: string | null;
          method?: string;
          ip?: string | null;
          user_agent?: string | null;
          device?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          email?: string;
          user_id?: string | null;
          success?: boolean;
          failure_reason?: string | null;
          method?: string;
          ip?: string | null;
          user_agent?: string | null;
          device?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      order_history: {
        Row: {
          id: number;
          order_id: string;
          order_number: number;
          customer_id: string | null;
          action: string;
          old_status: Database["public"]["Enums"]["order_status"] | null;
          new_status: Database["public"]["Enums"]["order_status"] | null;
          changes: Json;
          changed_by: string | null;
          changed_by_role: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          order_id: string;
          order_number: number;
          customer_id?: string | null;
          action: string;
          old_status?: Database["public"]["Enums"]["order_status"] | null;
          new_status?: Database["public"]["Enums"]["order_status"] | null;
          changes?: Json;
          changed_by?: string | null;
          changed_by_role: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          order_id?: string;
          order_number?: number;
          customer_id?: string | null;
          action?: string;
          old_status?: Database["public"]["Enums"]["order_status"] | null;
          new_status?: Database["public"]["Enums"]["order_status"] | null;
          changes?: Json;
          changed_by?: string | null;
          changed_by_role?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: number;
          customer_id: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          content_id: string | null;
          item_type: Database["public"]["Enums"]["content_type"];
          item_title: string;
          details: string;
          price: number | null;
          status: Database["public"]["Enums"]["order_status"];
          admin_note: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number?: number;
          customer_id?: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          content_id?: string | null;
          item_type: Database["public"]["Enums"]["content_type"];
          item_title: string;
          details: string;
          price?: number | null;
          status?: Database["public"]["Enums"]["order_status"];
          admin_note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: number;
          customer_id?: string | null;
          customer_name?: string;
          customer_email?: string;
          customer_phone?: string;
          content_id?: string | null;
          item_type?: Database["public"]["Enums"]["content_type"];
          item_title?: string;
          details?: string;
          price?: number | null;
          status?: Database["public"]["Enums"]["order_status"];
          admin_note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_content_id_fkey";
            columns: ["content_id"];
            isOneToOne: false;
            referencedRelation: "site_content";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string;
          role: Database["public"]["Enums"]["user_role"];
          is_blocked: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          phone?: string;
          role?: Database["public"]["Enums"]["user_role"];
          is_blocked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone?: string;
          role?: Database["public"]["Enums"]["user_role"];
          is_blocked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      site_content: {
        Row: {
          id: string;
          key: string;
          type: Database["public"]["Enums"]["content_type"];
          section: string;
          label: string;
          title: string;
          body: string;
          image_url: string;
          link_url: string;
          category: string;
          price: number | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          type: Database["public"]["Enums"]["content_type"];
          section?: string;
          label: string;
          title?: string;
          body?: string;
          image_url?: string;
          link_url?: string;
          category?: string;
          price?: number | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          type?: Database["public"]["Enums"]["content_type"];
          section?: string;
          label?: string;
          title?: string;
          body?: string;
          image_url?: string;
          link_url?: string;
          category?: string;
          price?: number | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      begin_login: {
        Args: { p_secret: string; p_email: string; p_ip: string; p_user_agent: string; p_device: string };
        Returns: boolean;
      };
      record_login: {
        Args: {
          p_secret: string;
          p_email: string;
          p_success: boolean;
          p_reason: string;
          p_method: string;
          p_ip: string;
          p_user_agent: string;
          p_device: string;
        };
        Returns: string;
      };
    };
    Enums: {
      content_type: "text" | "image" | "service" | "template" | "step";
      order_status: "pending" | "reviewing" | "in_progress" | "completed" | "cancelled";
      user_role: "customer" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
