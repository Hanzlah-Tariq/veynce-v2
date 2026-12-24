import { createRootRoute } from "@tanstack/react-router";
import { AppShell } from "../features/layout/app-shell";
import { NotFoundPage } from "./not-found";

export const rootRoute = createRootRoute({
  component: AppShell,
  notFoundComponent: NotFoundPage,
});
