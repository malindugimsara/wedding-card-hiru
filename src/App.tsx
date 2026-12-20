import { BrowserRouter, Route, Routes } from "react-router-dom";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { InviteGenerator } from "./pages/InviteGenerator.tsx";
import { Analytics } from "@vercel/analytics/react";
import RSVPList from "./components/wedding/RSVPList.tsx";
import { Toaster as HotToaster } from "react-hot-toast";
import RSVPViewerList from "./components/wedding/RSVPViewerList.tsx";

const App = () => (
  <>
    <HotToaster position="top-center" reverseOrder={false} />

    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />

        {/* Admin/Generator Routes */}
        <Route path="/invitegenerator" element={<InviteGenerator />} />
        <Route path="/admin/rsvps77" element={<RSVPList />} />
        <Route path="/viewrsvp" element={<RSVPViewerList />} />

        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    <Analytics />
  </>
);

export default App;