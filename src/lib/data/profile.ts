import { createClient } from "@/lib/supabase/server";
import { getShowcaseProfileByUsername } from "@/lib/data/showcase-profiles";
import { Profile } from "@/types/bento";

export async function getProfileByUsername(username: string): Promise<Profile> {
  const showcase = getShowcaseProfileByUsername(username);
  if (showcase) {
    return showcase;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, theme")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    console.error("getProfileByUsername failed:", username, error);
    throw new Error("Failed to fetch profile", {
      cause: error,
    });
  }

  return data as Profile;
}
