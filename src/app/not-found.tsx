import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="demo-missing">
      <div className="demo-missing__mark" aria-hidden="true">
        <Building2 />
      </div>
      <p className="restaurant-eyebrow">Private preview</p>
      <h1>This page or business concept is no longer available.</h1>
      <p>
        The link may be outdated, disabled, or removed after the discussion
        ended.
      </p>
      <Link className="restaurant-button restaurant-button--dark" href="/">
        <ArrowLeft aria-hidden="true" size={17} />
        Return to Demo Studio
      </Link>
    </main>
  );
}
