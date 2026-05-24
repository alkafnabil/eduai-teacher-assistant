"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

type AssignmentOption = {
  id: string;
  title: string;
  className: string;
  subjectName: string;
};

export function AIQuestionGenerator({ assignments }: { assignments: AssignmentOption[] }) {
  const [assignmentId, setAssignmentId] = useState(assignments[0]?.id || "");
  const [kind, setKind] = useState<"mcq" | "essay">("mcq");
  const [output, setOutput] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function generate() {
    if (!assignmentId) {
      setMessage("Pilih tugas terlebih dahulu.");
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/ai/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId, kind }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Gagal generate soal.");
      } else {
        setOutput(data.output);
        setMessage("Soal berhasil dibuat dan disimpan.");
      }
    } catch {
      setMessage("Gagal menghubungi server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Tugas</label>
          <select
            value={assignmentId}
            onChange={(event) => setAssignmentId(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
          >
            {assignments.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title} - {assignment.className}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">Jenis Soal</label>
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setKind("mcq")}
              className={`rounded-md px-3 py-2 text-sm font-semibold ${
                kind === "mcq" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
              }`}
            >
              Pilihan Ganda
            </button>
            <button
              type="button"
              onClick={() => setKind("essay")}
              className={`rounded-md px-3 py-2 text-sm font-semibold ${
                kind === "essay" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
              }`}
            >
              Essay
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={pending || !assignments.length}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-blue-300"
        >
          <Sparkles className="h-4 w-4" />
          {pending ? "Generate..." : "Generate Soal"}
        </button>

        {message ? (
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-900">
            {message}
          </div>
        ) : null}
      </div>

      <pre className="min-h-80 whitespace-pre-wrap rounded-lg bg-slate-950 p-5 text-sm leading-6 text-white">
        {output || "Hasil generate soal akan muncul di sini."}
      </pre>
    </div>
  );
}
