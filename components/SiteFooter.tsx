"use client";

import Link from "next/link";
import { SignupForm } from "@/components/SignupForm";
import {
  CONTACT_EMAIL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Link className="footer-wordmark" href="/">
            Thinking While Drinking
          </Link>
          <p>Guided conversation nights in San Diego and Phoenix.</p>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p className="footer-socials">
            <a href={INSTAGRAM_URL}>Instagram</a>
            <a href={FACEBOOK_URL}>Facebook</a>
          </p>
        </div>
        <div className="footer-col">
          <h2>Nights by city</h2>
          <Link href="/nights?city=San%20Diego">San Diego</Link>
          <Link href="/nights?city=Phoenix">Phoenix</Link>
        </div>
        <div className="footer-col">
          <h2>Get involved</h2>
          <Link href="/host">Host a night</Link>
          <Link href="/host/playbook">Host playbook</Link>
          <Link href="/membership">Membership</Link>
        </div>
        <div className="footer-col">
          <h2>About</h2>
          <Link href="/how">How it works</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-signup">
          <h2>Email</h2>
          <p>Leave an email if you want to hear about upcoming nights.</p>
          <SignupForm kind="email_signup" compact idPrefix="footer-email" />
        </div>
      </div>
      <div className="site-footer-base">
        <p>© 2027 Thinking While Drinking</p>
        <p>
          Team nights still live on the current business page:{" "}
          <a href="https://thinkingwhiledrinking.org/business">
            thinkingwhiledrinking.org/business
          </a>
        </p>
        <p>
          <Link href="/admin">Admin</Link>
        </p>
      </div>
    </footer>
  );
}
