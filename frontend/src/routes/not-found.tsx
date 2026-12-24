import { Link } from "@tanstack/react-router";
import { buttonClass } from "../ui/button";
import { useTitle } from "../ui/use-title";

export function NotFoundPage() {
  useTitle("Page not found");
  return (
    <div className="narrow-width flex flex-col gap-6">
      <p className="caption">Error 404</p>
      <h1 className="h1">Page not found</h1>
      <p className="lead">
        If you typed the address, check it is correct. If you followed a link,
        it may be out of date.
      </p>
      <p>If you were checking an agreement, you may need to start again.</p>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/" className={buttonClass("primary")}>
          Go to the home page
        </Link>
        <Link to="/example" className={buttonClass("tertiary")}>
          See an example report
        </Link>
      </div>
    </div>
  );
}
