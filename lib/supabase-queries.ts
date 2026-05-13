import { supabase } from "./supabase";

export interface RegistroIndigena {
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
}

// Registros
export async function loadRegistros(estado: "draft" | "published") {
  const { data, error } = await supabase
    .from("registros_indigenas")
    .select("*")
    .eq("estado", estado);
  if (error) throw error;
  return data || [];
}

export async function saveRegistro(registro: RegistroIndigena & { estado: string }) {
  if (registro.id) {
    const { error } = await supabase
      .from("registros_indigenas")
      .update(registro)
      .eq("id", registro.id);
    if (error) throw error;
  } else {
    const { data, error } = await supabase
      .from("registros_indigenas")
      .insert([registro])
      .select();
    if (error) throw error;
    return data?.[0];
  }
}

export async function deleteRegistro(id: number) {
  const { error } = await supabase
    .from("registros_indigenas")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function deleteRegistros(ids: number[]) {
  const { error } = await supabase
    .from("registros_indigenas")
    .delete()
    .in("id", ids);
  if (error) throw error;
}

// Administradores
export async function loadAdmins() {
  const { data, error } = await supabase
    .from("admin_users")
    .select("username, password");
  if (error) throw error;
  return data || [];
}

export async function addAdmin(username: string, password: string) {
  const { data, error } = await supabase
    .from("admin_users")
    .insert([{ username, password }])
    .select();
  if (error) throw error;
  return data?.[0];
}

export async function deleteAdmin(username: string) {
  const { error } = await supabase
    .from("admin_users")
    .delete()
    .eq("username", username);
  if (error) throw error;
}

// Configuración
export async function loadConfig() {
  const { data, error } = await supabase
    .from("visor_config")
    .select("*")
    .limit(1)
    .single();

  // PostgREST returns PGRST116 / "The result contains 0 rows" when .single() is used but table is empty.
  if (error) {
    const code = (error as any)?.code ?? (error as any)?.status?.toString();
    const message = (error as any)?.message ?? String(error);
    if (code === "PGRST116" || message.includes("result contains 0 rows") || message.includes("0 rows")) {
      return null; // treat empty table as no config
    }
    throw error;
  }

  return data;
}

export async function updateConfig(config: any) {
  const { error } = await supabase
    .from("visor_config")
    .update(config)
    .eq("id", 1);
  if (error) throw error;
}
