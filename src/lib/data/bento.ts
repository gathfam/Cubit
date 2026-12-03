import { BentoItem } from "@/types/bento";
import { getShowcaseItemsByUserId } from "@/lib/data/showcase-profiles";
import { createClient } from "../supabase/server";

export async function getBentoItems(userId: string): Promise<BentoItem[]> {
  const showcaseItems = getShowcaseItemsByUserId(userId);
  if (showcaseItems) {
    return showcaseItems;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bento_items")
    .select("id, user_id, type, position_order, col_span, row_span, content")
    .eq("user_id", userId)
    .order("position_order", { ascending: true });

  if (error) {
    console.error("getBentoItems failed:", userId, error);
    throw new Error("Failed to fetch bento items", { cause: error });
  }
  return data as unknown as BentoItem[];
}
