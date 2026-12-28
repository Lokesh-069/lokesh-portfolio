// One instanced mesh keeps this voxel workshop inexpensive to rotate.
import * as T from "three";
export function workshop(canvas: HTMLCanvasElement, fail: () => void) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setSize(960, 880, false);
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(),
    cam = new T.OrthographicCamera(-8.4, 8.4, 7.7, -7.7, 0.1, 120);
  let seed = 717;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.89 }),
    4500,
  );
  const obj = new T.Object3D();
  let n = 0;
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    rz = 0,
  ) {
    obj.position.set(x, y, z);
    obj.rotation.z = rz;
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    mesh.setMatrixAt(n, obj.matrix);
    mesh.setColorAt(n++, new T.Color(c));
  }
  const cube = (x: number, y: number, z: number, w: number, c: string) => box(x, y, z, w, w, w, c);
  const pick = (a: string[]) => a[Math.floor(rand() * a.length)];
  for (let i = -6; i <= 6; i++)
    for (let k = -4; k <= 4; k++) {
      const dist = Math.hypot(i, k * 1.32);
      if (dist > 5.65 + rand() * 0.9) continue;
      const len = Math.round((6.55 - dist) * 0.8 + rand() * 1.7);
      for (let y = 0; y < len; y++) {
        const c =
          y === 0
            ? ["#96543d", "#995739", "#7e4637"]
            : y === 1
              ? ["#62384c", "#654052", "#593455"]
              : ["#473159", "#422e56", "#30274e", "#292749"];
        cube(i, -0.64 - y, k, 1.005, pick(c));
        for (let p = 0; p < 4; p++)
          box(
            i + rand() * 0.74 - 0.37,
            -0.64 - y + rand() * 0.6 - 0.3,
            k + 0.505,
            0.18,
            0.13,
            0.02,
            rand() > 0.5 ? "#422249" : "#b37c68",
          );
      }
      box(i, -0.12, k, 1.01, 0.32, 1.01, pick(["#6edc46", "#70cc43", "#94de49", "#59c343"]));
      if (dist > 4 && rand() < 0.27)
        for (let y = 0; y < 1 + rand() * 6; y++)
          cube(i + 0.34, -y * 0.39 - 0.2, k + 0.48, 0.42, pick(["#148468", "#18866c", "#408f50"]));
      if (dist > 3 && rand() > 0.5) {
        for (let j = 0; j < 4; j++)
          box(
            i + rand() * 0.68 - 0.34,
            0.16,
            k + rand() * 0.65 - 0.32,
            0.09,
            0.14 + rand() * 0.4,
            0.1,
            "#429834",
          );
        if (rand() > 0.6) cube(i, 0.4, k, 0.24, pick(["#f35444", "#ffd939", "#f9ffff"]));
      }
    }
  function tree(x: number, z: number, h: number) {
    box(x, 1.64 * h, z, 0.65 * h, 3.34 * h, 0.68 * h, "#783a35");
    for (let y = 0; y < 4; y++)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          if (Math.hypot(i, j) > 2.48 - (y > 1 ? (y - 1) * 0.6 : 0) || rand() > 0.92) continue;
          cube(
            x + i * 0.74 * h,
            (3.15 + y * 0.73) * h,
            z + j * 0.74 * h,
            0.75 * h,
            pick(y > 1 ? ["#4cca71", "#38af56", "#61db62"] : ["#148050", "#1b984f", "#167752"]),
          );
        }
  }
  tree(3.85, -1.85, 0.99);
  tree(4.8, 0.6, 0.53);
  tree(-4.5, -1.72, 0.65);
  // Industrial arm: rotating base, two rigid links, joint housings and a parallel gripper.
  const steel = "#304165",
    dark = "#152140",
    orange = "#ff9217",
    gold = "#ffc12c",
    white = "#ddecff",
    aqua = "#29efff";
  function joint(x: number, y: number) {
    for (const z of [-0.58, 0.58]) {
      box(x, y, z, 1.31, 1.32, 0.34, dark);
      box(x, y, z * 1.27, 1.01, 1.01, 0.15, steel);
      box(x, y, z * 1.42, 0.59, 0.59, 0.14, white);
      box(x, y, z * 1.56, 0.34, 0.34, 0.11, aqua);
    }
  }
  function link(x: number, y: number, b: number, c: number) {
    const angle = Math.atan2(c - y, b - x),
      d = Math.hypot(c - y, b - x);
    box((x + b) / 2, (y + c) / 2, 0, d, 1.03, 1.12, orange, angle);
    box((x + b) / 2, (y + c) / 2, 0.57, d - 0.57, 0.71, 0.11, gold, angle);
    box((x + b) / 2, (y + c) / 2, 0.65, d - 0.95, 0.17, 0.09, "#be4d16", angle);
    box((x + b) / 2, (y + c) / 2, -0.63, d, 0.56, 0.24, steel, angle);
  }
  for (const [w, y, h, c] of [
    [3.1, 0.2, 0.38, dark],
    [2.8, 0.48, 0.19, aqua],
    [2.57, 0.78, 0.45, steel],
    [2.2, 1.16, 0.34, orange],
    [1.7, 1.5, 0.4, gold],
  ] as const)
    box(1.5, y, 0, w, h, w, c);
  link(1.5, 2, 2.5, 5.7);
  link(2.5, 5.7, -1.52, 6.95);
  link(-1.52, 6.95, -2.75, 5.25);
  joint(1.5, 2);
  joint(2.5, 5.7);
  joint(-1.52, 6.95);
  box(-2.75, 5, 0, 1.05, 0.94, 0.9, steel);
  box(-2.75, 4.49, 0, 0.75, 0.27, 0.72, aqua);
  box(-2.75, 4.22, 0, 2.36, 0.34, 0.82, white);
  for (const dx of [-1, 1]) {
    box(-2.75 + dx, 3.65, 0, 0.32, 1, 0.66, steel);
    box(-2.75 + dx * 0.89, 3.1, 0, 0.47, 0.32, 0.64, white);
  }
  cube(-2.75, 2.78, 0, 1.24, "#20cfea");
  for (const i of [-0.59, 0.59])
    for (const j of [-0.59, 0.59]) {
      box(-2.75 + i, 2.78 + j, 0, 0.09, 0.09, 1.28, "#bbffff");
      box(-2.75 + i, 2.78, j, 0.09, 1.28, 0.09, "#bbffff");
      box(-2.75, 2.78 + i, j, 1.28, 0.09, 0.09, "#bbffff");
    }
  for (const [x, z] of [
    [-2.4, 3.46],
    [4, 2.15],
    [-5, 0.35],
  ]) {
    box(x, 0.65, z, 0.2, 1.3, 0.2, "#653939");
    box(x, 1.18, z, 0.32, 0.27, 0.32, orange);
    box(x, 1.5, z, 0.27, 0.42, 0.27, "#fff09d");
    const light = new T.PointLight("#ff8c24", 6, 3);
    light.position.set(x, 1.65, z);
    s.add(light);
  }
  const beacon = new T.PointLight("#17eeff", 12, 4);
  beacon.position.set(-2.75, 2.35, 1.27);
  s.add(beacon);
  const sun = new T.DirectionalLight("#fff2d6", 2.44);
  sun.position.set(-6, 13, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.035;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -9 });
  sun.shadow.camera.updateProjectionMatrix();
  const rim = new T.DirectionalLight("#a490ff", 3.4);
  rim.position.set(4, 4, -6);
  mesh.count = n;
  mesh.castShadow = mesh.receiveShadow = true;
  s.add(mesh, sun, rim, new T.HemisphereLight("#f2f8ff", "#ac77ff", 1.36));
  const draw = (angle: number) => {
    cam.position.set(Math.sin(angle) * 28, 11.85, Math.cos(angle) * 28);
    cam.lookAt(0, 1.38, 0);
    r.render(s, cam);
  };
  canvas.addEventListener("webglcontextlost", fail);
  draw(0.49);
  return {
    draw,
    dispose: () => {
      canvas.removeEventListener("webglcontextlost", fail);
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
      sun.shadow.dispose();
      r.dispose();
    },
  };
}
