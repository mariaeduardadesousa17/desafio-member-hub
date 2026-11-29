import { Suspense } from "react";
import { EventsPage } from "@/features/events/components/events-page";

// EventsPage lê a URL com useSearchParams, que o Next exige dentro de Suspense
export default function Page() {
  return (
    <Suspense>
      <EventsPage />
    </Suspense>
  );
}
