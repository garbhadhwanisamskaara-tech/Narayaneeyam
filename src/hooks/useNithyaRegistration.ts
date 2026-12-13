import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useNithyaRegistration(userId: string | undefined, pathname: string) {
  const isHome = pathname === "/";
  const { data } = useQuery({
    queryKey: ["nithya-registration", userId],
    enabled: Boolean(userId) && isHome,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("am_i_registered_nithya");
      if (error) throw error;
      return data === true;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

  return Boolean(userId) && isHome && data === true;
}