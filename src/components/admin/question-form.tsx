"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DIFFICULTIES, MATH_DOMAINS, CHOICE_LABELS } from "@/lib/constants";

export type QuestionDefaults = {
  domain: string;
  skill: string;
  difficulty: string;
  type: "MCQ" | "GRID";
  stem: string;
  explanation: string;
  choices: { text: string; isCorrect: boolean }[];
  gridAnswer: string | null;
};

const EMPTY: QuestionDefaults = {
  domain: MATH_DOMAINS[0],
  skill: "",
  difficulty: "MEDIUM",
  type: "MCQ",
  stem: "",
  explanation: "",
  choices: [
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ],
  gridAnswer: "",
};

export function QuestionForm({
  action,
  defaults = EMPTY,
  submitLabel = "Save question",
}: {
  action: (formData: FormData) => Promise<void>;
  defaults?: QuestionDefaults;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<"MCQ" | "GRID">(defaults.type);
  const [correctIndex, setCorrectIndex] = useState(
    Math.max(0, defaults.choices.findIndex((c) => c.isCorrect)),
  );

  const choiceDefaults = [0, 1, 2, 3].map((i) => defaults.choices[i]?.text ?? "");

  return (
    <form action={action} className="mx-auto max-w-3xl px-6 py-8 sm:px-8">
      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select name="domain" label="Domain" defaultValue={defaults.domain} options={[...MATH_DOMAINS]} />
          <Field name="skill" label="Skill" defaultValue={defaults.skill} placeholder="e.g. Linear equations in one variable" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Select name="difficulty" label="Difficulty" defaultValue={defaults.difficulty} options={[...DIFFICULTIES]} />
          <div>
            <label className="mono-label">Type</label>
            <select
              name="type"
              value={type}
              onChange={(e) => setType(e.target.value as "MCQ" | "GRID")}
              className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="MCQ">Multiple choice</option>
              <option value="GRID">Grid-in (student response)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mono-label">Question stem</label>
          <textarea
            name="stem"
            defaultValue={defaults.stem}
            required
            rows={3}
            placeholder="If 3x + 7 = 22, what is the value of x?"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>

        {type === "MCQ" ? (
          <div>
            <label className="mono-label">Choices — select the correct answer</label>
            <div className="mt-2 flex flex-col gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="correctIndex"
                      value={i}
                      checked={correctIndex === i}
                      onChange={() => setCorrectIndex(i)}
                      className="accent-[var(--color-primary)]"
                    />
                    <span className="grid h-7 w-7 place-items-center rounded bg-surface-3 font-mono text-xs font-bold text-muted">
                      {CHOICE_LABELS[i]}
                    </span>
                  </label>
                  <input
                    name={`choice${CHOICE_LABELS[i]}`}
                    defaultValue={choiceDefaults[i]}
                    placeholder={`Choice ${CHOICE_LABELS[i]}`}
                    className="flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Field
            name="gridAnswer"
            label="Accepted answer(s)"
            defaultValue={defaults.gridAnswer ?? ""}
            placeholder="e.g. 5  (comma-separate multiple accepted answers)"
          />
        )}

        <div>
          <label className="mono-label">Explanation / worked solution</label>
          <textarea
            name="explanation"
            defaultValue={defaults.explanation}
            rows={3}
            placeholder="Subtract 7 from both sides: 3x = 15, so x = 5."
            className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => router.push("/admin/questions")} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  defaultValue,
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mono-label">{label}</label>
      <input
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}

function Select({
  name,
  label,
  defaultValue,
  options,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  options: string[];
}) {
  return (
    <div>
      <label className="mono-label">{label}</label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
