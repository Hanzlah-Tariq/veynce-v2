import { createRoute, notFound } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const eligibilityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/start/$step",
  beforeLoad: ({ params }) => {
    if (!/^[1-4]$/.test(params.step)) throw notFound();
  },
  component: () => <h1>Eligibility question</h1>,
});

export const notSuitableRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/start/not-suitable",
  component: () => <h1>Not suitable</h1>,
});
