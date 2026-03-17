import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("suggestions")
      .select("id, title, author, created_at")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json(
      (data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        author: r.author ?? undefined,
        createdAt: r.created_at,
      }))
    );
  } catch (err) {
    console.error("GET /api/suggestions", err);
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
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
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("suggestions")
      .insert({ title, author })
      .select("id, title, author, created_at")
      .single();
    if (error) throw error;
    return NextResponse.json({
      id: data.id,
      title: data.title,
      author: data.author ?? undefined,
      createdAt: data.created_at,
    });
  } catch (err) {
    console.error("POST /api/suggestions", err);
    return NextResponse.json(
      { error: "Failed to add suggestion" },
      { status: 500 }
    );
  }
}
