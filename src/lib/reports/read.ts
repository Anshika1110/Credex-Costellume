import { cache } from "react";
import { loadPublicReport, reportDependencies } from "./server";

export const readPublicReport = cache((slug: string) =>
  loadPublicReport(slug, reportDependencies()),
);
