"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function useIsOwner(
  profileId: string,
  initialIsOwner = false,
): boolean {
  const [isOwner, setIsOwner] = useState(initialIsOwner);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function syncOwner() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;

      if (sessionData.session) {
        setIsOwner(sessionData.session.user.id === profileId);
      }
    }

    syncOwner();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        setIsOwner(false);
        return;
      }
      if (session) {
        setIsOwner(session.user.id === profileId);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [profileId]);

  return isOwner;
}
