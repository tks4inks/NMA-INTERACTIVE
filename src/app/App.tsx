import { useEffect, useRef, type MouseEvent } from "react";
import { BoardPage } from "../lesson/BoardPage";
import { CheckpointPage } from "../lesson/CheckpointPage";
import { LessonPage } from "../lesson/LessonPage";
import { SecondLookPage } from "../lesson/SecondLookPage";
import { useProgress } from "../progress/store";
import { About } from "./About";
import { CourseMap } from "./CourseMap";
import { NotFound } from "./NotFound";
import { Glossary } from "./Glossary";
import { Notebook } from "./Notebook";
import { Report } from "./Report";
import { ProjectPage, Research } from "./Research";
import { parseRoute, useHash, type Route } from "./route";
import { ThemeButton } from "./ThemeButton";

const site = "NMA Interactive";

function show(route: Route): { title: string; page: React.JSX.Element } {
  switch (route.page) {
    case "map":
      return { title: site, page: <CourseMap /> };
    case "about":
      return { title: `About | ${site}`, page: <About /> };
    case "glossary":
      return { title: `Glossary | ${site}`, page: <Glossary /> };
    case "notebook":
      return { title: `Your notebook | ${site}`, page: <Notebook /> };
    case "second-look":
      return { title: `Second look | ${site}`, page: <SecondLookPage /> };
    case "report":
      return { title: `Your Case Report | ${site}`, page: <Report /> };
    case "research":
      return { title: `Research level | ${site}`, page: route.project ? <ProjectPage key={route.project} id={route.project} /> : <Research /> };
    case "lesson":
      return {
        title: `${route.lesson} | ${site}`,
        page: <LessonPage key={route.lesson} code={route.lesson} step={route.step} />,
      };
    case "board":
      return { title: `Clue board ${route.group} | ${site}`, page: <BoardPage key={route.group} group={route.group} /> };
    case "checkpoint":
      return { title: `Checkpoint ${route.group} | ${site}`, page: <CheckpointPage letter={route.group} /> };
    case "not-found":
      return { title: `Page not found | ${site}`, page: <NotFound /> };
  }
}

const problems = {
  blocked: "This browser is not letting the site save your progress. Save a backup file before you leave.",
  unreadable: "Your saved progress could not be read, so this is a fresh start. The old copy was kept in this browser.",
};

export function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const { title, page } = show(route);
  const { problem } = useProgress();
  const main = useRef<HTMLElement>(null);
  const shownHash = useRef(hash);

  useEffect(() => {
    document.title = title;
    if (shownHash.current === hash) return;
    shownHash.current = hash;
    window.scrollTo(0, 0);
    main.current?.focus(); // so screen readers and the keyboard start on the new page
  }, [hash, title]);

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
          {(["map", "research", "notebook", "report", "glossary", "about"] as const).map((name) => (
            <a key={name} href={name === "map" ? "#/" : `#/${name}`} aria-current={route.page === name ? "page" : undefined}>
              {name.charAt(0).toUpperCase() + name.slice(1)}
            </a>
          ))}
        </nav>
        <ThemeButton />
      </header>
      <main id="main" ref={main} tabIndex={-1} className="page">
        {problem && (
          <p className="notice" role="alert">
            {problems[problem]} <a href="#/notebook">Open your notebook</a>
          </p>
        )}
        {page}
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
