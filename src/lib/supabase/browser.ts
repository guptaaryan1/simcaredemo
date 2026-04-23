import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseBrowserConfig } from "@/lib/supabase/config";

export function createBrowserSupabaseClient() {
  const { url, publishableKey } = requireSupabaseBrowserConfig();

  return createBrowserClient(url, publishableKey);
}
