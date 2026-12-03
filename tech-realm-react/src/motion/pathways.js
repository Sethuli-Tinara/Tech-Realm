import * as THREE from "three";
export function createPathwayModel() {
  const sculpture = new THREE.Group();
  const colors = {
    stone: 0xb790e3,
    pale: 0xe8d9f8,
    deep: 0x54368e,
    base: 0x3d2475,
    silver: 0xd5cfe1,
  };
  const materials = Object.fromEntries(
    Object.entries(colors).map(([k, c]) => [
      k,
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: k === "silver" ? 0.34 : 0.72,
        metalness: k === "silver" ? 0.55 : 0.08,
      }),
    ]),
  );
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  function box(x, y, z, w, h, d, mat = "stone") {
    const mesh = new THREE.Mesh(boxGeometry, materials[mat]);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    sculpture.add(mesh);
    return mesh;
  }
  // Platforms share dimensions and align with stair landings.
  box(0, -0.32, 0, 8.7, 0.45, 7.3, "base");
  box(-2.1, 0, 1.6, 3.5, 0.25, 2.5, "deep");
  box(1.8, 0.9, -1.7, 3.4, 0.3, 3, "stone");
  box(-2, 2.1, -2.6, 3, 0.3, 1.8, "pale");
  box(2.1, 2.8, 1.6, 2.9, 0.3, 2.2, "deep");
  // Ascending terraces make actual continuous pathways.
  for (let i = 0; i < 13; i++) {
    const height = 0.2 + i * 0.16;
    box(-2.45, height / 2, 1.9 - i * 0.32, 1.15, height, 0.34, "stone");
  }
  for (let i = 0; i < 10; i++)
    box(-2 + i * 0.36, 1.93 - i * 0.105, -2.6, 0.37, 0.22, 1, "pale");
  for (let i = 0; i < 13; i++)
    box(
      2.2,
      1.04 + i * 0.14,
      -1.8 + i * 0.29,
      1.1,
      0.2,
      0.3,
      i > 7 ? "pale" : "stone",
    );
  // Structural supports, open frames and slender metal fins.
  box(-2.9, 1, -2.6, 0.22, 2.2, 1.7, "deep");
  box(2.8, 1.4, 1.6, 0.26, 2.6, 1.7, "base");
  box(0.9, 1.4, 1.6, 0.18, 2.7, 1.7, "base");
  function portal(x, y, z, w, h, d, mat) {
    box(x - w / 2, y + h / 2, z, 0.26, h, d, mat);
    box(x + w / 2, y + h / 2, z, 0.26, h, d, mat);
    box(x, y + h, z, w + 0.26, 0.28, d, mat);
  }
  portal(-2, 2.25, -2.6, 1.95, 3.1, 0.6, "pale");
  portal(2.1, 2.95, 1.6, 1.7, 2.4, 0.4, "stone");
  for (let i = 0; i < 7; i++)
    box(
      3.35,
      0.85 + i * 0.07,
      -2.8 + i * 0.3,
      0.1,
      1.7 + i * 0.14,
      0.08,
      "silver",
    );
  // A lit inset route is part of the sculpture, rather than a floating decoration.
  const route = new THREE.MeshBasicMaterial({ color: 0xe8d9f8 });
  const routeGeometry = new THREE.BoxGeometry(1, 1, 1);
  const line = new THREE.Mesh(routeGeometry, route);
  line.scale.set(2.7, 0.012, 0.045);
  line.position.set(1.6, 1.06, -0.35);
  sculpture.add(line);

  sculpture.rotation.y = -0.22;
  function dispose() {
    const geometries = new Set(),
      materials = new Set();
    sculpture.traverse((o) => {
      if (o.geometry) geometries.add(o.geometry);
      if (o.material) materials.add(o.material);
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  }
  return { root: sculpture, dispose };
}

// Fit all eight world-space bounds corners to the current camera and viewport.
// The margin reserves room for pointer parallax and antialiased edges.
export function fitPathwayCamera(camera, root, width, height) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root),
    center = bounds.getCenter(new THREE.Vector3());
  camera.lookAt(center);
  camera.updateMatrixWorld(true);
  let halfW = 0,
    halfH = 0;
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) {
        const p = new THREE.Vector3(x, y, z).applyMatrix4(
          camera.matrixWorldInverse,
        );
        halfW = Math.max(halfW, Math.abs(p.x));
        halfH = Math.max(halfH, Math.abs(p.y));
      }
  const aspect = width / height,
    vertical = Math.max(halfH, halfW / aspect) * 1.09;
  camera.left = -vertical * aspect;
  camera.right = vertical * aspect;
  camera.top = vertical;
  camera.bottom = -vertical;
  camera.updateProjectionMatrix();
  return bounds;
}

export function createPathwayScene(host, reduce) {
  const mobile = innerWidth < 801,
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.7));
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-9, 9, 8, -8, 0.1, 100),
    model = createPathwayModel();
  scene.add(model.root);
  scene.add(new THREE.HemisphereLight(0xf8edff, 0x3b2468, 2.3));
  const key = new THREE.DirectionalLight(0xfff7e8, 3.3);
  key.position.set(-8, 14, 9);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb49bdf, 1.6);
  rim.position.set(8, 5, -7);
  scene.add(rim);
  const progress = { value: 0 },
    view = { value: 0 };
  let disposed = false,
    visible = true,
    frame = 0,
    targetX = 0,
    targetY = 0,
    x = 0,
    y = 0;
  const positions = [
    new THREE.Vector3(12, 13, 18),
    new THREE.Vector3(4, 16, 20),
    new THREE.Vector3(-10, 12, 19),
  ];
  function render() {
    if (disposed || !host.clientWidth || !host.clientHeight) return;
    x += (targetX - x) * 0.045;
    y += (targetY - y) * 0.045;
    const v = Math.max(0, Math.min(2, view.value)),
      i = Math.min(1, Math.floor(v));
    camera.position.copy(positions[i]).lerp(positions[i + 1], v - i);
    if (!reduce.matches) {
      camera.position.x += x;
      camera.position.y += y * 0.6;
    }
    model.root.rotation.y = -0.22 + progress.value * 0.12;
    fitPathwayCamera(camera, model.root, host.clientWidth, host.clientHeight);
    renderer.render(scene, camera);
    host.classList.add("loaded");
    host.dataset.rendered = "true";
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    render();
  }
  function loop() {
    if (disposed || !visible || document.hidden) return;
    render();
    frame = requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) {
      render();
      if (!reduce.matches) loop();
    }
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      start();
    },
    { rootMargin: "100px" },
  );
  io.observe(host);
  const move = (e) => {
    if (reduce.matches || e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    targetX = (e.clientX - r.left) / r.width - 0.5;
    targetY = (e.clientY - r.top) / r.height - 0.5;
  };
  const leave = () => {
    targetX = 0;
    targetY = 0;
  };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", start);
  reduce.addEventListener("change", start);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    host.classList.remove("loaded");
    cancelAnimationFrame(frame);
    visible = false;
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    visible = true;
    resize();
    start();
  });
  host.appendChild(renderer.domElement);
  resize();
  start();
  return {
    progress,
    view,
    render,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
      model.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      host.classList.remove("loaded");
    },
  };
}
