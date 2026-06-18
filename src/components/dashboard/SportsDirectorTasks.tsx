import { useEffect, useState } from "react";
import { SectionCard } from "@/components/shared/Primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Check } from "lucide-react";

type Task = {
  id: string;
  title: string;
  due?: string;
  priority: "low" | "medium" | "high";
  done: boolean;
  createdAt: number;
};

const KEY = "sd_tasks_v1";

function load(): Task[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    { id: crypto.randomUUID(), title: "Wochenplanung mit Trainerteam", priority: "high", done: false, createdAt: Date.now() },
    { id: crypto.randomUUID(), title: "Gespräch Berater Spieler #9", priority: "medium", done: false, createdAt: Date.now() },
  ];
}

function save(tasks: Task[]) {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
}

const priorityStyles: Record<Task["priority"], string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  high: "bg-red-500/15 text-red-600 dark:text-red-400",
};

export function SportsDirectorTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");

  useEffect(() => { setTasks(load()); }, []);
  useEffect(() => { if (tasks.length) save(tasks); }, [tasks]);

  const add = () => {
    const t = title.trim();
    if (!t) return;
    const next: Task = { id: crypto.randomUUID(), title: t, due: due || undefined, priority, done: false, createdAt: Date.now() };
    const updated = [next, ...tasks];
    setTasks(updated);
    save(updated);
    setTitle(""); setDue(""); setPriority("medium");
  };

  const toggle = (id: string) => {
    const updated = tasks.map(x => x.id === id ? { ...x, done: !x.done } : x);
    setTasks(updated); save(updated);
  };

  const remove = (id: string) => {
    const updated = tasks.filter(x => x.id !== id);
    setTasks(updated); save(updated);
  };

  const openCount = tasks.filter(t => !t.done).length;

  return (
    <SectionCard
      title="Open tasks"
      description={`${openCount} offen · Sportdirektor`}
    >
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Neue Aufgabe…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") add(); }}
            className="flex-1"
          />
          <Input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="sm:w-40"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task["priority"])}
            className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
          >
            <option value="low">Niedrig</option>
            <option value="medium">Mittel</option>
            <option value="high">Hoch</option>
          </select>
          <Button onClick={add} size="sm" className="gap-1">
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-xs text-muted-foreground py-4 text-center">Noch keine Aufgaben. Füge oben die erste hinzu.</div>
        ) : (
          <ul className="divide-y divide-border -mx-5">
            {tasks.map(t => (
              <li key={t.id} className="px-5 py-2.5 flex items-center gap-3">
                <button
                  onClick={() => toggle(t.id)}
                  className={`h-5 w-5 rounded border flex items-center justify-center shrink-0 ${t.done ? "bg-primary border-primary text-primary-foreground" : "border-input"}`}
                  aria-label="toggle"
                >
                  {t.done && <Check className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-medium truncate ${t.done ? "line-through text-muted-foreground" : ""}`}>{t.title}</div>
                  {t.due && <div className="text-xs text-muted-foreground">fällig {new Date(t.due).toLocaleDateString()}</div>}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityStyles[t.priority]}`}>
                  {t.priority}
                </span>
                <button onClick={() => remove(t.id)} className="text-muted-foreground hover:text-destructive" aria-label="delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}
