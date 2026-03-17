"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

type Suggestion = {
  id: string;
  title: string;
  author?: string;
  createdAt: string;
};

type BookPick = {
  id: string;
  title: string;
  author?: string;
  pickedAt: string;
  source: "random" | "manual";
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function Home() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [picks, setPicks] = useState<BookPick[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [suggestionTitle, setSuggestionTitle] = useState("");
  const [suggestionAuthor, setSuggestionAuthor] = useState("");
  const [addingSuggestion, setAddingSuggestion] = useState(false);

  const [pickTitle, setPickTitle] = useState("");
  const [pickAuthor, setPickAuthor] = useState("");
  const [addingPick, setAddingPick] = useState(false);

  const [pickingRandom, setPickingRandom] = useState(false);

  const fetchLists = async () => {
    try {
      setError(null);
      const [sRes, pRes] = await Promise.all([
        fetch("/api/suggestions"),
        fetch("/api/picks"),
      ]);
      if (!sRes.ok) throw new Error("Failed to load suggestions");
      if (!pRes.ok) throw new Error("Failed to load picks");
      const sData = await sRes.json();
      const pData = await pRes.json();
      setSuggestions(sData);
      setPicks(pData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleAddSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = suggestionTitle.trim();
    if (!title) return;
    setAddingSuggestion(true);
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author: suggestionAuthor.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add");
      setSuggestions((prev) => [...prev, data]);
      setSuggestionTitle("");
      setSuggestionAuthor("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add suggestion");
    } finally {
      setAddingSuggestion(false);
    }
  };

  const handleAddPick = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = pickTitle.trim();
    if (!title) return;
    setAddingPick(true);
    try {
      const res = await fetch("/api/picks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author: pickAuthor.trim() || undefined,
          source: "manual",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add");
      setPicks((prev) => [data, ...prev]);
      setPickTitle("");
      setPickAuthor("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add pick");
    } finally {
      setAddingPick(false);
    }
  };

  const handleRandomPick = async () => {
    setPickingRandom(true);
    setError(null);
    try {
      const res = await fetch("/api/picks/random", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to pick");
      setPicks((prev) => [data.pick, ...prev]);
      await fetchLists();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to pick random book");
    } finally {
      setPickingRandom(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-4 py-4">
        <h1 className="text-2xl font-semibold">Book Club</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Share this link so anyone can add suggestions and pick books.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
          }}
        >
          Copy link
        </Button>
      </header>

      {error && (
        <div className="mx-4 mt-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle>Suggestions</CardTitle>
              <p className="text-sm text-muted-foreground">
                Anyone with the link can add a book suggestion.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={handleAddSuggestion}
                className="flex flex-col gap-2"
              >
                <Input
                  placeholder="Book title"
                  value={suggestionTitle}
                  onChange={(e) => setSuggestionTitle(e.target.value)}
                  disabled={addingSuggestion}
                />
                <Input
                  placeholder="Author (optional)"
                  value={suggestionAuthor}
                  onChange={(e) => setSuggestionAuthor(e.target.value)}
                  disabled={addingSuggestion}
                />
                <Button type="submit" disabled={addingSuggestion}>
                  {addingSuggestion ? "Adding…" : "Add suggestion"}
                </Button>
              </form>
              <ScrollArea className="h-[240px] rounded-md border">
                <ul className="space-y-2 p-3">
                  {suggestions.length === 0 ? (
                    <li className="text-sm text-muted-foreground">
                      No suggestions yet. Add one above.
                    </li>
                  ) : (
                    suggestions.map((s) => (
                      <li
                        key={s.id}
                        className="rounded-md bg-muted/50 px-3 py-2 text-sm"
                      >
                        <span className="font-medium">{s.title}</span>
                        {s.author && (
                          <span className="text-muted-foreground">
                            {" "}
                            — {s.author}
                          </span>
                        )}
                        <span className="block text-xs text-muted-foreground">
                          Added {formatDate(s.createdAt)}
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Book picks */}
          <Card>
            <CardHeader>
              <CardTitle>Book picks</CardTitle>
              <p className="text-sm text-muted-foreground">
                Selected books (random or added manually).
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                variant="secondary"
                onClick={handleRandomPick}
                disabled={suggestions.length === 0 || pickingRandom}
                className="w-full"
              >
                {pickingRandom
                  ? "Picking…"
                  : "Pick a book at random"}
              </Button>
              <form onSubmit={handleAddPick} className="flex flex-col gap-2">
                <Input
                  placeholder="Book title"
                  value={pickTitle}
                  onChange={(e) => setPickTitle(e.target.value)}
                  disabled={addingPick}
                />
                <Input
                  placeholder="Author (optional)"
                  value={pickAuthor}
                  onChange={(e) => setPickAuthor(e.target.value)}
                  disabled={addingPick}
                />
                <Button type="submit" variant="outline" disabled={addingPick}>
                  {addingPick ? "Adding…" : "Add book pick (manual)"}
                </Button>
              </form>
              <ScrollArea className="h-[240px] rounded-md border">
                <ul className="space-y-2 p-3">
                  {picks.length === 0 ? (
                    <li className="text-sm text-muted-foreground">
                      No picks yet. Use random pick or add one manually.
                    </li>
                  ) : (
                    picks.map((p) => (
                      <li
                        key={p.id}
                        className="rounded-md bg-muted/50 px-3 py-2 text-sm"
                      >
                        <span className="font-medium">{p.title}</span>
                        {p.author && (
                          <span className="text-muted-foreground">
                            {" "}
                            — {p.author}
                          </span>
                        )}
                        <div className="mt-1 flex items-center gap-2">
                          <Badge
                            variant={p.source === "random" ? "default" : "secondary"}
                          >
                            {p.source === "random" ? "Random" : "Manual"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(p.pickedAt)}
                          </span>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
