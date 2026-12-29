const revealTargets = document.querySelectorAll(
  "main > section:not(.hero):not(.detail-page), .project, .detail-card"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );

  revealTargets.forEach((target) => {
    target.classList.add("scroll-reveal");
    observer.observe(target);
  });
}
