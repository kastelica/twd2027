"use client";

import Link from "next/link";
import { TopicVideo } from "@/components/TopicVideo";
import type { LiveSlide } from "@/lib/types";

export function DeckSlideView({
  slide,
  hostName,
  remaining,
  surveyQr,
  tipQrDataUrl,
}: {
  slide: LiveSlide;
  hostName: string;
  remaining?: string;
  surveyQr: string;
  tipQrDataUrl: string;
}) {
  if (slide.kind === "video") {
    return (
      <div className="deck-video">
        <p className="deck-note">Today&apos;s host: {hostName || "Host announced soon"}</p>
        <TopicVideo
          youtubeUrl={slide.youtubeUrl}
          title={slide.topic}
          videoTitle={slide.videoTitle}
          channelName={slide.channelName}
          duration={slide.duration}
          variant="deck"
        />
      </div>
    );
  }

  if (slide.kind === "host") {
    return (
      <div className="deck-host">
        {slide.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="deck-host-photo" src={slide.photoUrl} alt="" />
        ) : (
          <span className="deck-host-initial">{slide.displayName.slice(0, 1)}</span>
        )}
        <h1>
          <Link href={`/hosts/${slide.slug}`}>{slide.displayName}</Link>
        </h1>
        {slide.bio ? <p className="deck-note">{slide.bio}</p> : null}
        {slide.hasTip ? (
          <p className="deck-note">
            If you want to thank {slide.displayName}, you can tip after the session.
          </p>
        ) : null}
      </div>
    );
  }

  if (slide.kind === "concept") {
    return <p className="pull-quote">{slide.concept}</p>;
  }

  if (slide.kind === "question") {
    return <p className="question">{slide.body}</p>;
  }

  if (slide.kind === "cue") {
    return (
      <div>
        <p className="question">{slide.body}</p>
        {remaining ? <p className="deck-note">{remaining}</p> : null}
      </div>
    );
  }

  return (
    <div className="qr-panel">
      <div>
        <h1>Thanks for coming</h1>
        <p className="deck-note">
          A short survey is ready if you want to say how the session went.
        </p>
      </div>
      <div className="qr-codes">
        <div className="qr-item">
          <div className="qr-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={surveyQr} alt="QR code for the survey" />
          </div>
          <p className="qr-caption">Survey</p>
        </div>
        {tipQrDataUrl ? (
          <div className="qr-item">
            <div className="qr-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tipQrDataUrl} alt="QR code to tip the host" />
            </div>
            <p className="qr-caption">Tip your host</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
