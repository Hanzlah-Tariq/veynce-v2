import { createRouter } from "@tanstack/react-router";
import { askRoute } from "./routes/ask";
import {
  answersRoute,
  checkingRoute,
  factRoute,
  uploadRoute,
} from "./routes/check";
import { exampleRoute } from "./routes/example";
import { homeRoute } from "./routes/home";
import {
  documentRoute,
  findingRoute,
  findingsRoute,
  nextStepsRoute,
  overviewRoute,
  reportRoute,
} from "./routes/report";
import { reportProblemRoute } from "./routes/report-a-problem";
import { rootRoute } from "./routes/root";
import { eligibilityRoute, notSuitableRoute } from "./routes/start";

export const routeTree = rootRoute.addChildren([
  homeRoute,
  eligibilityRoute,
  notSuitableRoute,
  uploadRoute,
  factRoute,
  answersRoute,
  checkingRoute,
  reportRoute.addChildren([
    overviewRoute,
    findingsRoute,
    findingRoute,
    documentRoute,
    nextStepsRoute,
  ]),
  askRoute,
  exampleRoute,
  reportProblemRoute,
]);

export const router = createRouter({ routeTree, scrollRestoration: true });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
