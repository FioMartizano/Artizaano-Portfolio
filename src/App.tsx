import { Routes, Route } from "react-router-dom";

import Hero from "./sections/Hero/Hero";
import About from "./sections/About/About";
import SelectedWorks from "./sections/SelectedWorks/SelectedWorks";
import ProjectDetail from "./pages/ProjectDetail/ProjectDetail";

function Home() {
  return (
    <>
      <Hero />
      <About />
      <SelectedWorks />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
    </Routes>
  );
}

export default App;