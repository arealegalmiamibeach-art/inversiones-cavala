"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { limpiarCambioObligatorio } from "@/lib/auth/contrasena-temporal";
import { debeCambiarContrasena } from "@/lib/auth/marca-contrasena";

export async function updatePassword(nueva: string): Promise<{ ok: boolean; error?: string }> {
  if (typeof nueva !== "string" || nueva.length < 8 || nueva.length > 128) {
    return { ok: false, error: "La contraseña debe tener entre 8 y 128 caracteres" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.updateUser({ password: nueva });

  if (error) {
    if (error.code === "same_password") return { ok: false, error: "La contraseña nueva tiene que ser distinta de la temporal." };
    if (error.code === "weak_password") return { ok: false, error: "La contraseña es muy débil. Usa una más larga o con más variedad de caracteres." };
    console.error(`[auth] updateUser falló (${error.code ?? error.status ?? "sin código"}): ${error.message}`);
    if (error.code === "session_not_found" || error.status === 401) {
      return { ok: false, error: "Tu sesión venció. Vuelve a iniciar sesión o solicita un nuevo enlace." };
    }
    return { ok: false, error: `No se pudo actualizar la contraseña (${error.code ?? error.message}).` };
  }
  if (debeCambiarContrasena(data.user)) await limpiarCambioObligatorio(data.user.id);

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
