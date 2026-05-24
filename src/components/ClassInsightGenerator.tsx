"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";

type ClassOption = {
  id: string;
  name: string;
  studentCount: number;
};

export function ClassInsightGenerator({ classes }: { classes: ClassOption[] }) {
  const [classId, setClassId] = useState(classes[0]?.id || "");
  const [output, setOutput] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function generate() {
    if (!classId) {
      setMessage("Pilih kelas terlebih dahulu.");
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/ai/class-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Gagal membuat insight.");
      } else {
        setOutput(data.output);
        setMessage("Insight berhasil dibuat dan disimpan.");
      }
    } catch {
      setMessage("Gagal menghubungi server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Kelas</label>
          <select
            value={classId}
            onChange={(event) => setClassId(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
          >
            {classes.map((classData) => (
              <option key={classData.id} value={classData.id}>
                {classData.name} - {classData.studentCount} siswa
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={pending || !classes.length}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-blue-300"
        >
          <BarChart3 className="h-4 w-4" />
          {pending ? "Menganalisis..." : "Generate Insight"}
        </button>

        {message ? (
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-900">
            {message}
          </div>
        ) : null}
      </div>

      <pre className="min-h-80 whitespace-pre-wrap rounded-lg bg-slate-950 p-5 text-sm leading-6 text-white">
        {output || "Insight kelas akan muncul di sini."}
      </pre>
    </div>
  );
}
