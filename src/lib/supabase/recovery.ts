import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { supabaseEnv } from "@/lib/env"

let client: SupabaseClient | undefined

/**
 * Yalnızca şifre sıfırlama için istemci. Varsayılan PKCE akışında maildeki bağlantı sadece isteğin
 * yapıldığı tarayıcıda açılabiliyor; mail uygulaması veya başka cihazda hata veriyor. Implicit akışta
 * bağlantı her cihazda çalışır. Oturum bellekte tutulur, yönetici çerezi oluşturmaz.
 */
export function createRecoveryClient() {
  if (!client) {
    const { url, anonKey } = supabaseEnv()
    client = createClient(url, anonKey, {
      auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: true, storageKey: "parfum-recovery" },
    })
  }
  return client
}
