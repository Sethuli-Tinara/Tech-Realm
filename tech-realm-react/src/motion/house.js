import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;
const smooth = (t) => t * t * (3 - 2 * t);

// Geometry is independent of the renderer so assembly can be checked without WebGL.
export function createHouseModel() {
  const root = new THREE.Group();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const phases = [];
  const palette = {
    base: 0x54368e,
    concrete: 0xe8d9f8,
    wall: 0xb790e3,
    roof: 0x6b43a4,
    metal: 0xd3c9e0,
    glass: 0xb7a6d7,
    door: 0x3d2475,
  };
  function phase(name, start, end, { y = 0, drop = 0, rise = false } = {}) {
    const group = new THREE.Group();
    group.position.y = y;
    root.add(group);
    const record = {
      name,
      start,
      end,
      group,
      y,
      drop,
      rise,
      materials: new Map(),
    };
    phases.push(record);
    return record;
  }
  function material(stage, key) {
    if (!stage.materials.has(key))
      stage.materials.set(
        key,
        new THREE.MeshStandardMaterial({
          color: palette[key],
          roughness: key === "glass" ? 0.2 : 0.65,
          metalness: key === "metal" ? 0.5 : 0.06,
          transparent: true,
          opacity: key === "glass" ? 0.38 : 1,
          depthWrite: key !== "glass",
          side: key === "glass" ? THREE.DoubleSide : THREE.FrontSide,
        }),
      );
    return stage.materials.get(key);
  }
  function box(stage, x, y, z, w, h, d, key = "concrete", rotation = 0) {
    const mesh = new THREE.Mesh(geometry, material(stage, key));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.z = rotation;
    mesh.castShadow = key !== "glass";
    mesh.receiveShadow = true;
    stage.group.add(mesh);
    return mesh;
  }
  const foundation = phase("Foundation", -0.12, 0.18, { rise: true });
  box(foundation, 0, -0.15, 0, 7.6, 0.32, 6, "base");
  box(foundation, 0, 0.08, 0, 6.5, 0.18, 4.9);
  for (const x of [-2.8, 0, 2.8])
    for (const z of [-1.95, 1.95])
      box(foundation, x, -0.42, z, 0.7, 0.3, 0.7, "base");
  // Posts rise from the finished floor, with beams seated directly on them.
  const frame = phase("Structure", 0.14, 0.4, { y: 0.18, rise: true });
  for (const x of [-3, 0, 3])
    for (const z of [-2.2, 2.2])
      box(frame, x, 1.45, z, 0.16, 2.9, 0.16, "metal");
  for (const z of [-2.2, 2.2]) box(frame, 0, 2.88, z, 6.2, 0.18, 0.18, "metal");
  for (const x of [-3, 0, 3]) box(frame, x, 2.88, 0, 0.18, 0.18, 4.6, "metal");
  const walls = phase("Walls", 0.34, 0.63, { y: 0.18, rise: true });
  box(walls, 0, 1.45, -2.23, 6.05, 2.9, 0.16, "wall");
  // Side walls surround window openings instead of covering the glazing.
  for (const x of [-3.03, 3.03]) {
    box(walls, x, 0.38, 0, 0.16, 0.76, 4.6, "wall");
    box(walls, x, 2.6, 0, 0.16, 0.6, 4.6, "wall");
    for (const z of [-1.8, 1.8]) box(walls, x, 1.5, z, 0.16, 1.65, 1, "wall");
  }
  box(walls, -0.2, 1.45, 2.22, 0.16, 2.9, 0.16, "wall");
  box(walls, 0, 2.8, 2.22, 6.1, 0.24, 0.16, "wall");
  const roof = phase("Roof", 0.58, 0.85, { y: 3.08, drop: 2 });
  const slope = Math.atan2(1.55, 3.4),
    length = Math.hypot(3.4, 1.55);
  box(roof, -1.7, 0.775, 0, length + 0.18, 0.2, 5.15, "roof", slope);
  box(roof, 1.7, 0.775, 0, length + 0.18, 0.2, 5.15, "roof", -slope);
  box(roof, 0, 1.6, 0, 0.14, 0.12, 5.2, "metal");
  // Triangular gables close both roof ends.
  const shape = new THREE.Shape();
  shape.moveTo(-3.05, 0);
  shape.lineTo(3.05, 0);
  shape.lineTo(0, 1.39);
  shape.closePath();
  const gableGeometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: false,
  });
  for (const z of [-2.3, 2.18]) {
    const gable = new THREE.Mesh(gableGeometry, material(roof, "wall"));
    gable.position.z = z;
    gable.castShadow = true;
    roof.group.add(gable);
  }
  const finish = phase("Windows & entrance", 0.77, 0.98, {
    y: 0.18,
    rise: true,
  });
  // Front glazing leaves a distinct doorway on the right.
  box(finish, -1.6, 1.42, 2.23, 2.7, 2.55, 0.045, "glass");
  box(finish, 0.75, 1.42, 2.23, 1.6, 2.55, 0.045, "glass");
  box(finish, 2.18, 1.24, 2.25, 1.08, 2.48, 0.09, "door");
  box(finish, 2.18, 1.52, 2.31, 0.77, 1.55, 0.025, "glass");
  box(finish, 2.57, 1.15, 2.34, 0.035, 0.3, 0.04, "metal");
  for (const x of [-2.95, -1.6, -0.25, 1.62, 2.76])
    box(finish, x, 1.4, 2.26, 0.055, 2.72, 0.075, "metal");
  for (const y of [0.07, 2.75])
    box(finish, -0.65, y, 2.26, 4.7, 0.055, 0.075, "metal");
  for (const x of [-3.04, 3.04]) {
    box(finish, x, 1.52, 0, 0.045, 1.5, 2.6, "glass");
    for (const z of [-1.3, 0, 1.3])
      box(finish, x, 1.52, z, 0.07, 1.6, 0.05, "metal");
  }
  const approach = phase("Ready for what’s next", 0.88, 1, { drop: 0.35 });
  for (let i = 0; i < 3; i++)
    box(
      approach,
      2.15,
      -0.13 - i * 0.08,
      2.65 + i * 0.4,
      1.6,
      0.14,
      0.43,
      "concrete",
    );
  box(approach, 2.15, -0.41, 3.75, 1.6, 0.07, 1.3, "concrete");
  // Roofline edges retain the proportions of a real assembled house.
  function setProgress(value) {
    const p = clamp(value, 0, 1);
    for (const stage of phases) {
      const t = smooth(
        clamp((p - stage.start) / (stage.end - stage.start), 0, 1),
      );
      stage.group.visible = t > 0;
      stage.group.scale.y = stage.rise ? Math.max(0.001, t) : 1;
      stage.group.position.y = stage.y + (1 - t) * stage.drop;
      for (const [key, mat] of stage.materials) {
        mat.opacity = t * (key === "glass" ? 0.38 : 1);
        mat.depthWrite = key !== "glass" && t > 0.95;
      }
    }
  }
  function dispose() {
    const geometries = new Set([geometry, gableGeometry]);
    root.traverse((o) => {
      if (o.geometry) geometries.add(o.geometry);
    });
    geometries.forEach((g) => g.dispose());
    phases.forEach((s) => s.materials.forEach((m) => m.dispose()));
  }
  setProgress(0);
  return { root, phases, setProgress, dispose };
}

export function createHouseScene(host, reduce) {
  const mobile = innerWidth < 801;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: !mobile,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.6));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const model = createHouseModel();
  scene.add(model.root);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.22, color: 0x110c1b }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.61;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(10, 20, 0x9c6dd7, 0x6b43a4);
  grid.position.y = -0.59;
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  scene.add(grid);
  scene.add(new THREE.HemisphereLight(0xf0e7ff, 0x25184d, 2.2));
  const key = new THREE.DirectionalLight(0xfff5ff, 4.1);
  key.position.set(-5, 10, 7);
  key.castShadow = !mobile;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  key.shadow.bias = -0.001;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb790e3, 2);
  rim.position.set(6, 6, -5);
  scene.add(rim);
  const progress = { value: 0 };
  let disposed = false,
    visible = false,
    raf = 0,
    last = -1;
  function render() {
    if (disposed) return;
    const p = reduce.matches ? 1 : clamp(progress.value, 0, 1);
    model.setProgress(p);
    // Scroll smoothing belongs to the scrub timeline, not a second frame-rate
    // dependent lerp. A fixed camera keeps the foundation anchored during assembly.
    const fit = Math.max(1, 1 / camera.aspect);
    camera.position.set(8.1 * fit, 8 * fit, 13.8 * fit);
    camera.lookAt(0, 1.35, 0);
    renderer.render(scene, camera);
    last = p;
    host.dataset.buildProgress = p.toFixed(3);
  }
  function loop() {
    if (disposed || !visible || document.hidden) return;
    if (Math.abs((reduce.matches ? 1 : progress.value) - last) > 0.0001)
      render();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) {
      render();
      if (!reduce.matches) loop();
    }
  }
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  });
  resize.observe(host);
  const observer = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      start();
    },
    { rootMargin: "80px" },
  );
  observer.observe(host);
  document.addEventListener("visibilitychange", start);
  reduce.addEventListener("change", start);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    visible = false;
    host.classList.remove("loaded");
  });
  host.appendChild(renderer.domElement);
  host.classList.add("loaded");
  render();
  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    resize.disconnect();
    document.removeEventListener("visibilitychange", start);
    reduce.removeEventListener("change", start);
    model.dispose();
    ground.geometry.dispose();
    ground.material.dispose();
    grid.geometry.dispose();
    grid.material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }
  return { progress, render, dispose };
}
