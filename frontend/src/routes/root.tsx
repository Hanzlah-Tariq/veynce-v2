import { createRootRoute } from "@tanstack/react-router";
import { NotFoundPage } from "./not-found";

export const rootRoute = createRootRoute({ notFoundComponent: NotFoundPage });
