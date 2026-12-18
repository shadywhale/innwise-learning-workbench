import { createFileRoute } from "@tanstack/react-router";
import { SprintPage } from "@/components/workbench-pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Agile Sprint Board | AvantStay" },
      {
        name: "description",
        content: "Track operational learning builds from intake and prototyping through deployment.",
      },
      { property: "og:title", content: "Agile Sprint Board | AvantStay" },
      {
        property: "og:description",
        content:
          "Track operational learning builds from intake and prototyping through SME approval and deployment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SprintPage,
});
