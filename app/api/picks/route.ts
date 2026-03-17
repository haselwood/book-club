import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("book_picks")
      .select("id, title, author, picked_at, source")
      .order("picked_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(
      (data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        author: r.author ?? undefined,
        pickedAt: r.picked_at,
        source: r.source,
      }))
    );
  } catch (err) {
    console.error("GET /api/picks", err);
    return NextResponse.json(
      { error: "Failed to fetch book picks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title =
      typeof body?.title === "string" ? body.title.trim() : undefined;
    if (!title) {
      return NextResponse.json(
        { error: "title is required" },
        { status: 400 }
      );
    }
    const author =
      typeof body?.author === "string" ? body.author.trim() || null : null;
    const source =
      body?.source === "random" || body?.source === "manual"
        ? body.source
        : "manual";
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("book_picks")
      .insert({ title, author, source })
      .select("id, title, author, picked_at, source")
      .single();
    if (error) throw error;
    return NextResponse.json({
      id: data.id,
      title: data.title,
      author: data.author ?? undefined,
      pickedAt: data.picked_at,
      source: data.source,
    });
  } catch (err) {
    console.error("POST /api/picks", err);
    return NextResponse.json(
      { error: "Failed to add book pick" },
      { status: 500 }
    );
  }
}
