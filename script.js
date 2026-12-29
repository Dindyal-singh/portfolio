// Initialize navigation and scroll UI immediately (independent of Three.js CDN)
const nav = document.querySelector(".nav");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function setMenuOpen(isOpen) {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.toggle("open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  if (nav) nav.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!navLinks.classList.contains("open"));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
      setMenuOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 800 && navLinks.classList.contains("open")) {
      setMenuOpen(false);
    }
  });
}

if (nav) {
  const updateNavSurface = () => {
    nav.classList.toggle("scrolled", window.scrollY > 24);
  };
  updateNavSurface();
  window.addEventListener("scroll", updateNavSurface, { passive: true });
}

// Lightweight WebGL background (skipped under Save-Data; tuned for mobile battery & portrait layout)
async function initBackground() {
  const canvas = document.querySelector("#webgl");
  if (!canvas) return;
  if (navigator.connection && navigator.connection.saveData) return;

  let THREE;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  } catch {
    return;
  }

  const isMobile = window.matchMedia("(max-width: 800px)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    35,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 6;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }

  const getPixelRatio = () =>
    Math.min(window.devicePixelRatio || 1, window.innerWidth <= 800 ? 1.5 : 2);

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(getPixelRatio());

  const geometry = new THREE.IcosahedronGeometry(1.45, isMobile ? 2 : 4);
  const material = new THREE.MeshBasicMaterial({
    color: 0x111111,
    wireframe: true,
    transparent: true,
    opacity: isMobile ? 0.08 : 0.11,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const base = { x: 2.7, y: 0.25, scale: 1 };
  const applyLayout = () => {
    const mobile = window.innerWidth <= 800;
    base.x = mobile ? 0.85 : 2.7;
    base.y = mobile ? 0.55 : 0.25;
    base.scale = mobile ? 0.85 : 1;
    mesh.position.set(base.x, base.y, -1);
    mesh.scale.setScalar(base.scale);
  };
  applyLayout();

  const pointer = { x: 0, y: 0 };
  if (isFinePointer && !reduceMotion) {
    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  let rafId = null;
  const renderFrame = () => {
    renderer.render(scene, camera);
  };

  function animate() {
    if (document.hidden) {
      rafId = null;
      return;
    }
    mesh.rotation.x += isMobile ? 0.0008 : 0.0012;
    mesh.rotation.y += isMobile ? 0.0012 : 0.0018;
    mesh.position.x += (base.x + pointer.x * 0.28 - mesh.position.x) * 0.025;
    mesh.position.y += (base.y - pointer.y * 0.22 - mesh.position.y) * 0.025;
    renderFrame();
    rafId = requestAnimationFrame(animate);
  }

  if (reduceMotion) {
    renderFrame();
  } else {
    animate();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && rafId === null) {
        animate();
      }
    });
  }

  window.addEventListener(
    "resize",
    () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(getPixelRatio());
      applyLayout();
      if (reduceMotion) renderFrame();
    },
    { passive: true }
  );
}

initBackground();
