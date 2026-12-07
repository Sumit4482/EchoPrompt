import { Route, Routes, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { ToastProvider } from "@/components/ui";
import Home from "@/pages/Home";
import Builder from "@/pages/Builder";
import Library from "@/pages/Library";

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/build" element={<Builder />} />
          <Route path="/library" element={<Library />} />
          <Route path="*" element={
            <div className="grid place-items-center gap-3 px-4 py-24 text-center">
              <h1 className="font-display text-4xl font-bold">Page not found</h1>
              <Link to="/" className="btn-primary">Back to templates</Link>
            </div>
          } />
        </Routes>
      </Layout>
    </ToastProvider>
  );
}
