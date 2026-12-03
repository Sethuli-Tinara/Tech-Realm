import * as THREE from "three";
import { createHouseScene } from "./house.js";
import { createPathwayScene } from "./pathways.js";
export function createArchitecture(host, reduce) {
  if (host.dataset.scene === "hero") return createPathwayScene(host, reduce);
  if (host.dataset.scene === "journey") return createHouseScene(host, reduce);
  const mobile = innerWidth < 801;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: !mobile,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.6));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);
  host.classList.add("loaded");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  const sculpture = new THREE.Group();
  scene.add(sculpture);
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
  const ambient = new THREE.HemisphereLight(0xe8d9f8, 0x25184d, 2);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xf4ebff, 4.5);
  key.position.set(-5, 11, 5);
  key.castShadow = !mobile;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  key.shadow.bias = -0.001;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9c6dd7, 2);
  rim.position.set(5, 5, -6);
  scene.add(rim);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ color: 0x110c1b, opacity: 0.25 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.55;
  floor.receiveShadow = true;
  scene.add(floor);
  sculpture.rotation.y = -0.22;
  sculpture.rotation.z = 0.015;
  // Fine structural edges and inset guide rails create depth at close range.
  const edgeGeometry = new THREE.EdgesGeometry(boxGeometry);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0xe8d9f8,
    transparent: true,
    opacity: 0.14,
  });
  const outline = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  outline.position.set(0, -0.08, 0);
  outline.scale.set(8.72, 0.02, 7.32);
  sculpture.add(outline);
  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8d9f8,
    roughness: 0.5,
    emissive: 0x8355c2,
    emissiveIntensity: 0.18,
  });
  const rails = [];
  for (let i = 0; i < 13; i++) {
    const rail = new THREE.Mesh(boxGeometry, railMaterial);
    rail.scale.set(0.035, 0.025, 0.24);
    rail.position.set(-1.94, 0.225 + i * 0.16, 1.9 - i * 0.32);
    sculpture.add(rail);
    rails.push(rail);
  }
  for (let i = 0; i < 13; i++) {
    const rail = new THREE.Mesh(boxGeometry, railMaterial);
    rail.scale.set(0.035, 0.025, 0.25);
    rail.position.set(2.69, 1.155 + i * 0.14, -1.8 + i * 0.29);
    sculpture.add(rail);
    rails.push(rail);
  }
  const lower = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const slab = new THREE.Mesh(boxGeometry, materials.base);
    slab.scale.set(8.1 - i * 0.55, 0.08, 6.7 - i * 0.55);
    slab.position.set(0, -0.65 - i * 0.23, 0);
    slab.receiveShadow = true;
    lower.add(slab);
  }
  sculpture.add(lower);
  const progress = { value: 0 },
    view = { value: 0 };
  let targetX = 0,
    targetY = 0,
    currentX = 0,
    currentY = 0,
    visible = true,
    frame = 0,
    disposed = false,
    dragging = false,
    dragStart = 0,
    dragOffset = 0;
  const positions = [
    new THREE.Vector3(12, 10, 14),
    new THREE.Vector3(3, 7.5, 16),
    new THREE.Vector3(-9, 7.8, 12),
  ];
  const base = new THREE.Vector3();
  const look = new THREE.Vector3(0, 1.65, 0);
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }
  function render() {
    if (disposed) return;
    currentX += (targetX - currentX) * 0.055;
    currentY += (targetY - currentY) * 0.055;
    const v = Math.max(0, Math.min(2, view.value)),
      index = Math.min(1, Math.floor(v));
    base.copy(positions[index]).lerp(positions[index + 1], v - index);
    camera.position.copy(base);
    const p = progress.value;
    if (host.dataset.scene === "journey") {
      camera.position.x -= p * 5;
      camera.position.y -= p * 0.7;
      camera.position.z -= p * 3;
      sculpture.rotation.y = -0.22 + p * 0.2;
    } else if (host.dataset.scene === "waitlist") {
      camera.position.set(-10, 9, 14);
      camera.position.x += p * 3;
      sculpture.rotation.y = 0.4;
    } else {
      camera.position.y -= p * 2;
      camera.position.z += p * 2.5;
      sculpture.rotation.y = -0.22 + p * 0.16;
    }
    if (!reduce.matches) {
      camera.position.x += currentX * 1.6;
      camera.position.y += currentY * 0.9;
      lower.position.y = -p * 0.35;
    }
    rails.forEach((rail, i) => {
      rail.visible =
        host.dataset.scene !== "journey" || i / rails.length <= 0.15 + p;
    });
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  function loop() {
    if (!visible || disposed || document.hidden) return;
    render();
    frame = requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) {
      if (reduce.matches) render();
      else loop();
    }
  }
  const viewport = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      start();
    },
    { rootMargin: "80px" },
  );
  viewport.observe(host);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const move = (e) => {
    if (reduce.matches || e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    targetX = (e.clientX - r.left) / r.width - 0.5;
    if (dragging) targetX += ((e.clientX - dragStart) / r.width) * 3;
    targetX += dragOffset;
    targetY = (e.clientY - r.top) / r.height - 0.5;
  };
  const down = (e) => {
    if (reduce.matches || e.pointerType !== "mouse" || e.button !== 0) return;
    dragging = true;
    dragStart = e.clientX;
    host.setPointerCapture(e.pointerId);
    host.classList.add("dragging");
  };
  const up = (e) => {
    if (!dragging) return;
    dragging = false;
    dragOffset = Math.max(-2, Math.min(2, targetX));
    if (host.hasPointerCapture(e.pointerId))
      host.releasePointerCapture(e.pointerId);
    host.classList.remove("dragging");
  };
  const leave = () => {
    if (!dragging) {
      targetX = dragOffset;
      targetY = 0;
    }
  };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", start);
  reduce.addEventListener("change", start);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    host.classList.remove("loaded");
    visible = false;
    cancelAnimationFrame(frame);
  });
  resize();
  start();
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    viewport.disconnect();
    ro.disconnect();
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
    host.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", start);
    reduce.removeEventListener("change", start);
    const geometries = new Set(),
      mats = new Set();
    scene.traverse((o) => {
      if (o.geometry) geometries.add(o.geometry);
      if (o.material) mats.add(o.material);
    });
    geometries.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }
  return { progress, view, render, dispose };
}
