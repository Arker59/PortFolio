"use strict";

const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    navLinks.classList.toggle("open");

    const expanded = navToggle.classList.contains("open");
    navToggle.setAttribute("aria-expanded", expanded);
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navToggle.classList.remove("open");
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const cursorDot = document.getElementById("cursor");
const cursorRing = document.getElementById("cursor-ring");

if (cursorDot && cursorRing && window.matchMedia("(pointer:fine)").matches) {

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  let ringX = mouseX;
  let ringY = mouseY;

  document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;

    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;

    requestAnimationFrame(animateRing);
  }

  animateRing();

  const hoverables = document.querySelectorAll("a, button");

  hoverables.forEach(el => {
    el.addEventListener("mouseenter", () => {
      cursorDot.style.width = "14px";
      cursorDot.style.height = "14px";

      cursorRing.style.width = "42px";
      cursorRing.style.height = "42px";
    });

    el.addEventListener("mouseleave", () => {
      cursorDot.style.width = "7px";
      cursorDot.style.height = "7px";

      cursorRing.style.width = "26px";
      cursorRing.style.height = "26px";
    });
  });
}

const bgCanvas = document.getElementById("bg");

if (bgCanvas && window.THREE) {

  const renderer = new THREE.WebGLRenderer({
    canvas: bgCanvas,
    antialias: true,
    alpha: true
  });

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    300
  );

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  scene.fog = new THREE.FogExp2(0x000000, 0.018);

  camera.position.set(0, 5, 0);
  camera.lookAt(0, 0, -60);

  const uniforms = {
    time: { value: 0.0 },
    speed: { value: 0.35 },
    brightness: { value: 0.65 },
    glowWidth: { value: 0.014 },
    color: { value: new THREE.Color(0x00ff88) }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,

    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform float time;
      uniform float speed;
      uniform float brightness;
      uniform float glowWidth;

      uniform vec3 color;

      varying vec2 vUv;

      float gridLine(float c, float w) {
        return smoothstep(w + .001, w - .001, abs(fract(c - .5) - .5));
      }

      void main() {

        float scroll = fract(vUv.y * 22.0 - time * speed);

        float h = gridLine(scroll, glowWidth);
        float v = gridLine(vUv.x * 22.0, glowWidth);

        float g = max(h, v);

        float fadeH = smoothstep(0.0, .12, vUv.y);

        float fadeE =
          smoothstep(0.0, .06, vUv.x) *
          smoothstep(1.0, .94, vUv.x);

        g *= fadeH * fadeE * brightness;

        gl_FragColor = vec4(color * g, g);
      }
    `
  });

  const grid = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 200, 1, 150),
    material
  );

  grid.rotation.x = -Math.PI / 2;
  grid.position.set(0, 0, -60);

  scene.add(grid);

  const stars = new Float32Array(250 * 3);

  for (let i = 0; i < 250; i++) {

    stars[i * 3] = (Math.random() - 0.5) * 300;
    stars[i * 3 + 1] = Math.random() * 60 + 2;
    stars[i * 3 + 2] = (Math.random() - 0.5) * 150;
  }

  const starGeo = new THREE.BufferGeometry();

  starGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(stars, 3)
  );

  const starMat = new THREE.PointsMaterial({
    color: 0x00ff88,
    size: 0.5,
    transparent: true,
    opacity: 0.68,
    sizeAttenuation: true
  });

  scene.add(new THREE.Points(starGeo, starMat));

  window.addEventListener("resize", () => {

    camera.aspect =
      window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );
  });

  let clock = 0;

  function animate() {

    requestAnimationFrame(animate);

    clock += 0.01;

    uniforms.time.value = clock;

    camera.position.x =
      Math.sin(clock * 0.05) * 1.5;

    camera.lookAt(
      Math.sin(clock * 0.05) * 0.5,
      0,
      -60
    );

    renderer.render(scene, camera);
  }

  animate();
}