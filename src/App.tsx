import { useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Hero from "./sections/Hero/Hero";
import About from "./sections/About/About";
import WorksBridge from "./sections/WorksBridge/WorksBridge";
import SelectedWorks from "./sections/SelectedWorks/SelectedWorks";
import ProjectDetail from "./pages/ProjectDetail/ProjectDetail";
import SchoolLab from "./sections/SchoolLab/SchoolLab";
import Tools from "./sections/Tools/Tools";
import Journey from "./sections/Journey/Journey";
import Archives from "./sections/Archive/Archives";
import Archive from "./sections/Archive/Archive";
import WhatIDo from "./sections/WhatIDo/WhatIDo";
import Contacts from "./sections/Contacts/Contacts";
import BackButton from "./components/BackButton/BackButton";

// Start every new page at the top instead of keeping the old scroll position
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Home() {
  return (
    <>
      <Hero />
      <About />
      <WhatIDo />
      <Journey />
      <WorksBridge />
      <SelectedWorks />
      <SchoolLab />
      <Archive />
      <Tools />
      <Contacts />
    </>
  );
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<><BackButton /><ProjectDetail /></>} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/works" element={<><BackButton /><SelectedWorks /></>} />
      </Routes>
    </>
  );
}

export default App;