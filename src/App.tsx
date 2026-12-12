
import { Routes, Route } from "react-router-dom";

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
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/archives" element={<Archives />} />
    </Routes>
  );
}

export default App;
