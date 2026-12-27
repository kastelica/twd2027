"use client";

import { FormEvent, useState } from "react";

const QUESTIONS = [
  {
    name: "conversation",
    label: "How did the conversation feel?",
    options: ["Easy", "Slow to start", "Hard to get a word in"],
  },
  {
    name: "topicLanded",
    label: "Did the topic stay with you?",
    options: ["Yes", "A little", "Not really"],
  },
  {
    name: "comeAgain",
    label: "Would you come to another night?",
    options: ["Yes", "Maybe", "No"],
  },
] as const;

export function SurveyForm({ nightId }: { nightId: string }) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    setStatus("Saving…");
    const response = await fetch("/api/survey", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nightId, ...data }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    setDone(true);
    setStatus("");
  }

  if (done) {
    return <p className="lede">Thank you. That helps the next night.</p>;
  }

  return (
    <form className="survey-form" onSubmit={onSubmit}>
      {QUESTIONS.map((question) => (
        <fieldset key={question.name}>
          <legend>{question.label}</legend>
          <div className="survey-options">
            {question.options.map((option) => (
              <label key={option}>
                <input type="radio" name={question.name} value={option} required />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div>
        <label htmlFor="survey-note">Anything the host should know?</label>
        <textarea id="survey-note" name="note" />
      </div>
      <div>
        <label htmlFor="survey-email">Email, if you want notes on later nights</label>
        <input id="survey-email" name="email" type="email" />
      </div>
      <div>
        <button type="submit">Send</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
