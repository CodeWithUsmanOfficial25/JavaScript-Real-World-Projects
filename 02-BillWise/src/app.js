const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.add("billwise-ready");

if (!prefersReducedMotion) {
    const cards = document.querySelectorAll(".feature-item, .simple-card");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.animate(
                    [
                        { opacity: 0, transform: "translateY(18px)" },
                        { opacity: 1, transform: "translateY(0)" }
                    ],
                    { duration: 550, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" }
                );
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    cards.forEach((card) => observer.observe(card));
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) {
            event.preventDefault();
        }
    });
});
