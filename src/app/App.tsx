import { useEffect, useRef, type MouseEvent } from "react";
import { About } from "./About";
import { CourseMap } from "./CourseMap";
import { NotFound } from "./NotFound";
import { useRoute, type Route } from "./route";
import { ThemeButton } from "./ThemeButton";

const pages: Record<Route, { title: string; Page: () => React.JSX.Element }> = {
  map: { title: "NMA Interactive", Page: CourseMap },
  about: { title: "About | NMA Interactive", Page: About },
  "not-found": { title: "Page not found | NMA Interactive", Page: NotFound },
};

export function App() {
  const route = useRoute();
  const { title, Page } = pages[route];
  const main = useRef<HTMLElement>(null);
  const shownRoute = useRef(route);

  useEffect(() => {
    document.title = title;
    if (shownRoute.current === route) return;
    shownRoute.current = route;
    window.scrollTo(0, 0);
    main.current?.focus(); // so screen readers and the keyboard start on the new page
  }, [route, title]);

  function skipToContent(event: MouseEvent) {
    event.preventDefault(); // the address after # belongs to the router
    main.current?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>
      <header className="site-header">
        <a className="wordmark" href="#/">
          NMA Interactive
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={route === "map" ? "page" : undefined}>
            Map
          </a>
          <a href="#/about" aria-current={route === "about" ? "page" : undefined}>
            About
          </a>
        </nav>
        <ThemeButton />
      </header>
      <main id="main" ref={main} tabIndex={-1} className="page">
        <Page />
      </main>
      <footer className="site-footer">
        <p>
          An independent project, not affiliated with or endorsed by Neuromatch Academy. Adapted from its{" "}
          <a href="https://github.com/NeuromatchAcademy/course-content">Computational Neuroscience course</a>.{" "}
          <a href="#/about">Credits and licences</a>
        </p>
      </footer>
    </>
  );
}
