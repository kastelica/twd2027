import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>Thinking While Drinking · San Diego and Phoenix</p>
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
