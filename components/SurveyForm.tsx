"use client";

import { FormEvent, useState } from "react";
import { TipSheet } from "@/components/TipSheet";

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
    label: "Would you come to another session?",
    options: ["Yes", "Maybe", "No"],
  },
] as const;

export function SurveyForm({
  nightId,
  hostId,
  nightTitle,
  venmo = "",
  cashApp = "",
  paypal = "",
}: {
  nightId: string;
  hostId?: string;
  hostName?: string;
  nightTitle?: string;
  venmo?: string;
  cashApp?: string;
  paypal?: string;
}) {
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
    return (
      <div className="stack">
        <p className="lede">Thank you. That helps the next session.</p>
        {hostId ? (
          <TipSheet
            hostId={hostId}
            nightId={nightId}
            nightTitle={nightTitle}
            venmo={venmo}
            cashApp={cashApp}
            paypal={paypal}
          />
        ) : null}
      </div>
    );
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
      {hostId ? (
        <fieldset>
          <legend>How was the host?</legend>
          <div className="survey-options">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value}>
                <input type="radio" name="hostRating" value={value} />
                {value}
              </label>
            ))}
          </div>
          <label htmlFor="host-comment">A private note for the host, optional</label>
          <textarea id="host-comment" name="hostComment" />
        </fieldset>
      ) : null}
      <div>
        <label htmlFor="survey-note">Anything the host should know?</label>
        <textarea id="survey-note" name="note" />
      </div>
      <div>
        <label htmlFor="survey-email">Email, if you want notes on later sessions</label>
        <input id="survey-email" name="email" type="email" />
      </div>
      <div>
        <button type="submit">Send</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
