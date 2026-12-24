import { useQuery } from "@tanstack/react-query";
import { createRoute } from "@tanstack/react-router";
import { statusQuery } from "../api/status";
import { rootRoute } from "./root";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

function HomePage() {
  const { data } = useQuery(statusQuery);
  return (
    <>
      <h1>Home</h1>
      {data && (
        <p>
          Rules last checked on {dateFormat.format(new Date(data.last_checked))}
        </p>
      )}
    </>
  );
}

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
