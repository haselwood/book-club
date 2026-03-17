import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
type SuggestionItem = { id: string; title: string; author: string | null };

export async function POST() {
  try {
    const supabase = createServerClient();
    const { data: suggestions, error: fetchError } = await supabase
      .from("suggestions")
      .select("id, title, author")
      .order("created_at", { ascending: true });
    if (fetchError) throw fetchError;
    if (!suggestions?.length) {
      return NextResponse.json(
        { error: "No suggestions to pick from" },
        { status: 400 }
      );
    }
    const idx = Math.floor(Math.random() * suggestions.length);
    const chosen = suggestions[idx] as SuggestionItem | undefined;
    if (!chosen) throw new Error("No suggestion selected");
    const { error: deleteError } = await supabase
      .from("suggestions")
      .delete()
      .eq("id", chosen.id);
    if (deleteError) throw deleteError;
    const { data: pick, error: insertError } = await supabase
      .from("book_picks")
      .insert({
        title: chosen.title,
        author: chosen.author,
        source: "random" as const,
      })
      .select("id, title, author, picked_at, source")
      .single();
    if (insertError) throw insertError;
    const row = pick as { id: string; title: string; author: string | null; picked_at: string; source: string } | null;
    if (!row) throw new Error("Insert failed");
    return NextResponse.json({
      pick: {
        id: row.id,
        title: row.title,
        author: row.author ?? undefined,
        pickedAt: row.picked_at,
        source: row.source,
      },
    });
  } catch (err) {
    console.error("POST /api/picks/random", err);
    return NextResponse.json(
      { error: "Failed to pick random book" },
      { status: 500 }
    );
  }
}
