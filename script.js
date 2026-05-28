const glow = document.querySelector(".cursor-glow");
const canvas = document.getElementById("orbitCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("pointermove", (event) => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const resizeCanvas = () => {
  if (!canvas || !ctx) return;
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};

const drawOrbit = (time = 0) => {
  if (!canvas || !ctx) return;
  const { width, height } = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);
  const cx = width * 0.58;
  const cy = height * 0.48;

  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const radiusX = 90 + i * 46;
    const radiusY = 32 + i * 21;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.42 + i * 0.18);
    ctx.strokeStyle = `rgba(111, 231, 242, ${0.26 - i * 0.035})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const dotAngle = time * 0.001;
  const dotX = cx + Math.cos(dotAngle) * 180;
  const dotY = cy + Math.sin(dotAngle) * 58;
  ctx.fillStyle = "rgba(242, 166, 90, 0.9)";
  ctx.beginPath();
  ctx.arc(dotX, dotY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.18);
  ctx.lineTo(width * 0.32, height * 0.18);
  ctx.moveTo(width * 0.08, height * 0.22);
  ctx.lineTo(width * 0.24, height * 0.22);
  ctx.stroke();

  if (!reduceMotion) requestAnimationFrame(drawOrbit);
};

if (canvas && ctx) {
  resizeCanvas();
  drawOrbit();
  window.addEventListener("resize", resizeCanvas);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (reduceMotion) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 6}deg) translateY(-2px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    projectCards.forEach((card) => {
      card.classList.toggle("hide", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

const slideshow = document.querySelector("[data-slideshow]");
const slides = slideshow ? Array.from(slideshow.querySelectorAll(".slide")) : [];
const dots = Array.from(document.querySelectorAll("[data-slide-dot]"));
const prevSlide = document.querySelector("[data-slide-prev]");
const nextSlide = document.querySelector("[data-slide-next]");
let activeSlide = 0;

const showSlide = (index) => {
  if (!slides.length) return;
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeSlide);
  });
  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === activeSlide);
  });
};

prevSlide?.addEventListener("click", () => showSlide(activeSlide - 1));
nextSlide?.addEventListener("click", () => showSlide(activeSlide + 1));
dots.forEach((dot) => {
  dot.addEventListener("click", () => showSlide(Number(dot.dataset.slideDot)));
});

if (slides.length && !reduceMotion) {
  setInterval(() => showSlide(activeSlide + 1), 5200);
}
