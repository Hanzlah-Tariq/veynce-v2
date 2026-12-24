import { createRoute, notFound } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/check/upload",
  component: () => <h1>Upload</h1>,
});

export const factRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/check/facts/$step",
  beforeLoad: ({ params }) => {
    if (!/^[1-5]$/.test(params.step)) throw notFound();
  },
  component: () => <h1>Fact question</h1>,
});

export const answersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/check/answers",
  component: () => <h1>Check your answers</h1>,
});

export const checkingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/check/running",
  component: () => <h1>Checking</h1>,
});
