export function About() {
  return (
    <div className="prose">
      <h1>About this course</h1>
      <p>
        NMA Interactive teaches computational neuroscience, the study of how brains work with information. It
        is for curious people with no technical background. You need no maths beyond arithmetic, and no
        programming.
      </p>
      <h2>What is in it</h2>
      <p>
        The Prep Course starts from zero, with brain basics, maths and Python. Fifteen cases follow, and then the finale, in
        which you answer a question of your own. Everything is open. Checkpoints tell you what to look at again, and
        never stop you.
      </p>
      <p>
        You write a page of your Case Report after each case. At the end, you can print it, or save it as a PDF, together
        with a certificate. The certificate only says that you did the work. It is not a qualification from Neuromatch
        Academy or any school.
      </p>
      <p>
        The <a href="#/research">research level</a> is an extra for people who want to do research. It has a harder Python project for each case.
      </p>
      <h2>About the data</h2>
      <p>
        All data in the labs are made up by a computer, and marked “Simulated data”. They follow the story of a real
        experiment, but the numbers you find here are not findings about real mice.
      </p>
      <p>
        Many projects at research level use real recordings, shared by Nicholas Steinmetz and colleagues and by the Allen Institute. Each
        project says which kind it uses.
      </p>
      <h2>Your privacy</h2>
      <p>
        There are no accounts, and this site has no cookies or tracking. Your answers, progress and
        theme are saved in this browser, on this device, and are never sent anywhere. The site has two
        addresses, one on Netlify and one on GitHub. Each host handles visits under its own privacy statement:{" "}
        <a href="https://www.netlify.com/privacy/">Netlify’s</a> or{" "}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s</a>.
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
        The voices in the intros are computer-made, with{" "}
        <a href="https://github.com/supertone-inc/supertonic">Supertonic</a>, an openly available speech model.
      </p>
      <p>This is an independent project, not affiliated with or endorsed by Neuromatch Academy.</p>
    </div>
  );
}
