import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Faltan variables de Supabase en .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      registros_indigenas: {
        Row: {
          id: number;
          etnia: string;
          subregion: string;
          municipio: string;
          comunidad: string;
          resguardo: string;
          personas: number;
          personas2025: number;
          familias: number;
          familias2025: number;
          areaHas: number;
          acuerdoResolucion: string;
          fechaActualizacion: string;
          observaciones: string;
          estado: "draft" | "published";
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["registros_indigenas"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["registros_indigenas"]["Insert"]>;
      };
      admin_users: {
        Row: {
          id: number;
          username: string;
          password: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["admin_users"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["admin_users"]["Insert"]>;
      };
      visor_config: {
        Row: {
          id: number;
          titulo: string;
          subtitulo: string;
          notaMetodologica: string;
          mostrarMapa: boolean;
          mostrarGraficos: boolean;
          mostrarTabla: boolean;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["visor_config"]["Row"], "id" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["visor_config"]["Insert"]>;
      };
    };
  };
};
