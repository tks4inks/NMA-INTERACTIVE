export function About() {
  return (
    <div className="prose">
      <h1>About this course</h1>
      <p>
        NMA Interactive teaches computational neuroscience, the study of how brains work with information. It
        is for curious people with no technical background. You need no maths beyond arithmetic, and no
        programming.
      </p>
      <h2>Where things stand</h2>
      <p>
        The course is being built in stages. The map shows the whole route. Each lesson and case is marked
        “Not open yet” until it is finished.
      </p>
      <h2>Your privacy</h2>
      <p>
        There are no accounts, and this site has no cookies or tracking. Your answers, progress and
        theme are saved in this browser, on this device, and are never sent anywhere. GitHub hosts the site, and it handles visits under{" "}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          its own privacy statement
        </a>
        .
      </p>
      <h2>Credits and licences</h2>
      <p>
        The course is adapted from two works by Neuromatch Academy:{" "}
        <a href="https://github.com/NeuromatchAcademy/course-content">the Computational Neuroscience course</a>{" "}
        and <a href="https://github.com/NeuromatchAcademy/precourse">its pre-course</a>. The order, story and
        explanations have been changed. Neuromatch Academy shares its content under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> and its code under the{" "}
        <a href="https://opensource.org/license/bsd-3-clause">BSD 3-Clause licence</a>. This site uses the same
        two licences.
      </p>
      <p>
        The story follows a real experiment:{" "}
        <a href="https://doi.org/10.1038/s41586-019-1787-x">Steinmetz and colleagues, 2019</a>, published in
        Nature.
      </p>
      <p>
        The voices in the cartoons are computer-made, with{" "}
        <a href="https://github.com/supertone-inc/supertonic">Supertonic</a>, an openly available speech model.
      </p>
      <p>This is an independent project, not affiliated with or endorsed by Neuromatch Academy.</p>
    </div>
  );
}
