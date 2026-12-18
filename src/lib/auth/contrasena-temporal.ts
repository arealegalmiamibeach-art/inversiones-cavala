import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { MARCA_CAMBIO_CONTRASENA } from "@/lib/auth/marca-contrasena";

/** Quita la marca después de que la persona eligió su propia contraseña. */
export async function limpiarCambioObligatorio(userId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(userId, { app_metadata: { [MARCA_CAMBIO_CONTRASENA]: false } });
    if (error) throw error;
  } catch (error) {
    // Sin service-role la marca queda puesta y el middleware lo devolvería a
    // /update-password: mejor que se vea en el log que un bucle mudo.
    console.error("[auth] no se pudo quitar la marca de contraseña temporal:", error);
  }
}
