import { useLayoutEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router-dom";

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

type ReturnLocation = {
  pathname: string;
  scrollY: number;
};

function ScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const scrollKey = `portfolio-scroll:${location.key}`;

    const saveScrollPosition = () => {
      sessionStorage.setItem(scrollKey, String(window.scrollY));
    };

    // Native internal links can reload the document. Preserve the page and
    // scroll position so the custom Back button can return to it.
    const saveReturnLocation = () => {
      saveScrollPosition();

      const returnLocation: ReturnLocation = {
        pathname: location.pathname,
        scrollY: window.scrollY,
      };

      sessionStorage.setItem(
        "portfolio-return-location",
        JSON.stringify(returnLocation)
      );
    };

    const requestedScrollY = location.state?.restoreScrollY;

    if (typeof requestedScrollY === "number") {
      window.scrollTo(0, requestedScrollY);
    } else if (navigationType === "POP") {
      const savedPosition = sessionStorage.getItem(scrollKey);
      window.scrollTo(0, savedPosition ? Number(savedPosition) : 0);
    } else {
      window.scrollTo(0, 0);
    }

    window.addEventListener("scroll", saveScrollPosition, { passive: true });
    window.addEventListener("pagehide", saveReturnLocation);

    return () => {
      saveScrollPosition();
      window.removeEventListener("scroll", saveScrollPosition);
      window.removeEventListener("pagehide", saveReturnLocation);
    };
  }, [location.key, location.pathname, location.state, navigationType]);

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
      <ScrollRestoration />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/projects/:slug"
          element={
            <>
              <BackButton />
              <ProjectDetail />
            </>
          }
        />
        <Route path="/archives" element={<Archives />} />
        <Route
          path="/works"
          element={
            <>
              <BackButton />
              <SelectedWorks />
            </>
          }
        />
      </Routes>
    </>
  );
}

export default App;
