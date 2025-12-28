import { Suspense } from "react";
import SwipeDeck from "@/components/SwipeDeck";

// This component handles the search params
function SwipeDeckWrapper() {
  // We'll read the URL parameter on the client side in SwipeDeck
  return <SwipeDeck />;
}

export default function Home() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-white" />}>
      <SwipeDeckWrapper />
    </Suspense>
  );
}

