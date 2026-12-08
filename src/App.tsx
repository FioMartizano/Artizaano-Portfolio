import { Routes, Route } from "react-router-dom";

import Hero from "./sections/Hero/Hero";
import About from "./sections/About/About";
import WorksBridge from "./sections/WorksBridge/WorksBridge";
import SelectedWorks from "./sections/SelectedWorks/SelectedWorks";
import ProjectDetail from "./pages/ProjectDetail/ProjectDetail";
import SchoolLab from "./sections/SchoolLab/SchoolLab";
import Archive from "./sections/Archive/Archive";
import Tools from "./sections/Tools/Tools";

function Home() {
  return (
    <>
      <Hero />
      <About />
      <WorksBridge />
      <SelectedWorks />
      <SchoolLab />
      <Archive />
      <Tools />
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