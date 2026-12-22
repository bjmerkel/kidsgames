import * as THREE from "three";
import { VIEW_H, VIEW_W } from "../game/constants";
import { HERO_LEVELS, HIT_Y, LANE_COLORS, type HeroState } from "./sim";

export type HeroView = {
  render: (state: HeroState) => void;
};

function laneX(lane: number, lanes: number): number {
  const width = 3.2 / lanes;
  return -1.6 + width * (lane + 0.5);
}

export function mountHeroView(canvas: HTMLCanvasElement): HeroView {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.setSize(VIEW_W, VIEW_H, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#141824");
  scene.fog = new THREE.Fog("#141824", 8, 22);
  const camera = new THREE.PerspectiveCamera(52, VIEW_W / VIEW_H, 0.1, 40);
  camera.position.set(0, 3.4, 6.2);
  camera.lookAt(0, 0.2, -4);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const spot = new THREE.DirectionalLight(0xfff2d2, 1.15);
  spot.position.set(2, 6, 4);
  scene.add(spot);

  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: "#2a2118", roughness: 0.7 }),
  );
  neck.position.set(0, -0.08, -4);
  scene.add(neck);

  const highway = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 0.04, 15.4),
    new THREE.MeshStandardMaterial({ color: "#1c2436", roughness: 0.55 }),
  );
  highway.position.set(0, 0.01, -3.8);
  scene.add(highway);

  const frets = new THREE.Group();
  scene.add(frets);
  const gems = new THREE.Group();
  scene.add(gems);
  const gemGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 18);
  const holdGeo = new THREE.BoxGeometry(0.16, 0.08, 1);

  return {
    render(state) {
      const level = HERO_LEVELS[state.levelIndex];
      while (frets.children.length) frets.remove(frets.children[0]);
      while (gems.children.length) gems.remove(gems.children[0]);

      for (let lane = 0; lane < level.lanes; lane += 1) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.05, 15.2),
          new THREE.MeshStandardMaterial({ color: "#d9c48a" }),
        );
        rail.position.set(-1.6 + (3.2 / level.lanes) * lane, 0.05, -3.8);
        frets.add(rail);
        const button = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20),
          new THREE.MeshStandardMaterial({
            color: LANE_COLORS[lane],
            emissive: state.held[lane] ? LANE_COLORS[lane] : "#000000",
            emissiveIntensity: state.held[lane] ? 0.7 : 0,
          }),
        );
        button.position.set(laneX(lane, level.lanes), 0.12, 2.3);
        frets.add(button);
      }

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(3.3, 0.06, 0.08),
        new THREE.MeshStandardMaterial({ color: "#fffdf8", emissive: "#fffdf8", emissiveIntensity: 0.35 }),
      );
      hit.position.set(0, 0.08, 2.15);
      frets.add(hit);

      for (const note of state.notes) {
        if (note.missed) continue;
        if (note.hit && !note.holding) continue;
        const z = 2.15 - ((HIT_Y - note.y) / 90);
        if (z < -10 || z > 3.2) continue;
        const gem = new THREE.Mesh(
          gemGeo,
          new THREE.MeshStandardMaterial({
            color: LANE_COLORS[note.lane],
            emissive: LANE_COLORS[note.lane],
            emissiveIntensity: note.holding ? 0.85 : 0.35,
          }),
        );
        gem.position.set(laneX(note.lane, level.lanes), 0.18, z);
        gems.add(gem);
        if (note.holdMs > 0) {
          const length = Math.max(0.4, note.holdMs / 280);
          const tail = new THREE.Mesh(
            holdGeo,
            new THREE.MeshStandardMaterial({ color: LANE_COLORS[note.lane], emissive: LANE_COLORS[note.lane], emissiveIntensity: 0.25 }),
          );
          tail.position.set(laneX(note.lane, level.lanes), 0.12, z - length / 2);
          tail.scale.z = length;
          gems.add(tail);
        }
      }

      renderer.render(scene, camera);
    },
  };
}
