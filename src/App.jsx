import { createContext, useContext, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell.jsx";
import { Home } from "./pages/Home.jsx";
import { Read } from "./pages/Read.jsx";
import { Desk } from "./pages/Desk.jsx";
import { Words } from "./pages/Words.jsx";
import { Studies } from "./pages/Studies.jsx";
import { Heed } from "./pages/Heed.jsx";

const BibleContext = createContext({ books: null, error: "" });

export function useBible() {
  return useContext(BibleContext);
}

export function App() {
  const [books, setBooks] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.BASE_URL}kjv.json`)
      .then((res) => {
        if (!res.ok) throw new Error("The King James text did not open.");
        return res.json();
      })
      .then((data) => {
        if (live) setBooks(data);
      })
      .catch((err) => {
        if (live) setError(err.message || "The King James text did not open.");
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <BibleContext.Provider value={{ books, error }}>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/read/:slug/:chapter" element={<Read />} />
          <Route path="/desk/:slug/:chapter/:verse" element={<Desk />} />
          <Route path="/words" element={<Words />} />
          <Route path="/studies" element={<Studies />} />
          <Route path="/heed" element={<Heed />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Shell>
    </BibleContext.Provider>
  );
}
