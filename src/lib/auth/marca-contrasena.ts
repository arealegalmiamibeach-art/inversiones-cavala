/**
 * Marca en `app_metadata` de Supabase Auth: la cuenta tiene una contraseña
 * temporal puesta por un administrador. Sólo la service-role puede escribir
 * `app_metadata`, así que el usuario no puede quitársela a mano.
 *
 * Sin `server-only` a propósito: lo importa el middleware.
 */
export const MARCA_CAMBIO_CONTRASENA = "debe_cambiar_contrasena";

export function debeCambiarContrasena(user: { app_metadata?: Record<string, unknown> } | null | undefined): boolean {
  return user?.app_metadata?.[MARCA_CAMBIO_CONTRASENA] === true;
}
