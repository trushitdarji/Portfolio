// Animations run only if GSAP loaded and the visitor allows motion
if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  gsap.registerPlugin(ScrollTrigger);

  // Hero intro
  gsap.from("header > *", { y: 40, opacity: 0, duration: 0.8, stagger: 0.15 });

  // Reveal on scroll
  gsap.utils.toArray("h2, article, dl div").forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 0.7,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll progress bar
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById("bar").style.transform = `scaleX(${scrollY / max})`;
});

// 3D logo sphere (drag to spin)
const sphere = document.getElementById("sphere");
const logos = [...document.querySelectorAll(".tile img")];
const items = logos.map((img, i) => {
  const el = document.createElement("span");
  el.appendChild(img.cloneNode()).alt = "";
  sphere.appendChild(el);
  const y = 1 - (2 * (i + 0.5)) / logos.length;
  const r = Math.sqrt(1 - y * y),
    a = i * 2.39996;
  return { el, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
});
let vx = 0.002,
  vy = 0.004,
  last = null;
function rotate(ax, ay) {
  const R = sphere.clientWidth / 2 - 32;
  items.forEach((p) => {
    let y = p.y * Math.cos(ax) - p.z * Math.sin(ax);
    let z = p.y * Math.sin(ax) + p.z * Math.cos(ax);
    const x = p.x * Math.cos(ay) + z * Math.sin(ay);
    z = z * Math.cos(ay) - p.x * Math.sin(ay);
    Object.assign(p, { x, y, z });
    p.el.style.transform = `translate(${x * R}px, ${y * R}px) scale(${0.7 + (z + 1) * 0.22})`;
    p.el.style.opacity = 0.35 + (z + 1) * 0.325;
    p.el.style.zIndex = Math.round((z + 1) * 50);
  });
}
rotate(0, 0);
sphere.onpointerdown = (e) => {
  last = e;
  sphere.setPointerCapture(e.pointerId);
};
sphere.onpointerup = sphere.onpointercancel = () => (last = null);
sphere.onpointermove = (e) => {
  if (!last) return;
  vy = (e.clientX - last.clientX) * 0.006;
  vx = -(e.clientY - last.clientY) * 0.006;
  last = e;
  if (calm) rotate(vx, vy);
};
if (!calm)
  (function spin() {
    rotate(vx, vy);
    vx += (0.002 - vx) * 0.03;
    vy += (0.004 - vy) * 0.03;
    requestAnimationFrame(spin);
  })();

// Cursor glow and 3D card tilt (mouse only)
if (!calm && matchMedia("(pointer: fine)").matches) {
  addEventListener("mousemove", (e) => {
    document.getElementById("glow").style.transform =
      `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  document.querySelectorAll("article").forEach((card) => {
    card.onmousemove = (e) => {
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    };
    card.onmouseleave = () => (card.style.transform = "");
  });
}

// Extra scroll animations
if (window.gsap && !calm) {
  const on = (trigger, extra = {}) => ({ trigger, start: "top 85%", ...extra });
  gsap.utils.toArray(".cards, .flow, article ul, #skills dd").forEach((box) => {
    gsap.from(box.children, {
      opacity: 0,
      y: 40,
      rotateX: -60,
      stagger: 0.12,
      duration: 0.6,
      clearProps: "all",
      scrollTrigger: on(box),
    });
  });
  gsap.from(".orbit", {
    scale: 0.3,
    opacity: 0,
    scrollTrigger: on(".orbit", { end: "top 35%", scrub: 1 }),
  });
  gsap.from(".big", {
    x: -80,
    opacity: 0,
    scrollTrigger: on(".big", { end: "top 55%", scrub: 1 }),
  });

  if (innerWidth > 1100)
    gsap.to("#sphere", {
      yPercent: 25,
      ease: "none",
      scrollTrigger: {
        trigger: "header",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
}
