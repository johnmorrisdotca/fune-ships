import { Box3, Matrix4, Quaternion, Ray, Triangle, Vector3 } from "three";
import { expect, test } from "vitest";
import { modelOf } from "../scripts/models.ts";
import { modelIo, packModel } from "../scripts/pack-models.ts";
import { hulls } from "../src/model/boats.ts";
import { meshOf, type Piece, piecesOf } from "../src/pieces.ts";

const up = new Vector3(0, 1, 0);
const details = ["near", "far"] as const;

function triangles(pieces: Piece[]) {
  const faces: Triangle[] = [];
  for (const { p, i } of meshOf(pieces).values()) {
    for (let j = 0; j < i.length; j += 3) {
      const point = (k: number) => new Vector3().fromArray(p, i[j + k] * 3);
      faces.push(new Triangle(point(0), point(1), point(2)));
    }
  }
  return faces;
}

function box(piece: Piece) {
  const points = triangles([piece]).flatMap(({ a, b, c }) => [a, b, c]);
  return new Box3().setFromPoints(points);
}

function cuts(edge: Triangle, face: Triangle) {
  const ray = new Ray(), hit = new Vector3();
  for (const [a, b] of [[edge.a, edge.b], [edge.b, edge.c], [edge.c, edge.a]]) {
    const length = ray.direction.subVectors(b, a).length();
    ray.origin.copy(a);
    ray.direction.normalize();
    if (ray.intersectTriangle(face.a, face.b, face.c, false, hit) && hit.distanceTo(a) <= length) return true;
  }
  return false;
}

function checkSwing(pieces: Piece[], name: string, start: number, end: number) {
  const moving = pieces.filter(p => p.kind !== "lines" && p.part?.name === name);
  const first = moving[0];
  if (first.kind === "lines" || !first.part) throw Error(name);
  const pivot = new Vector3(...first.part.pivot);
  const fixed = triangles(pieces.filter(p => p.kind === "lines" || !p.part))
    .map(face => ({ face, bounds: new Box3().setFromPoints([face.a, face.b, face.c]) }));
  const rest = triangles(moving);
  for (let angle = start; angle <= end; angle++) {
    const turn = (v: Vector3) => v.clone().sub(pivot).applyAxisAngle(up, angle * Math.PI / 180).add(pivot);
    for (const { a, b, c } of rest) {
      const face = new Triangle(turn(a), turn(b), turn(c));
      const bounds = new Box3().setFromPoints([face.a, face.b, face.c]);
      for (const { face: other, bounds: stationary } of fixed) {
        if (bounds.intersectsBox(stationary) && bounds.intersectsTriangle(other) && (cuts(face, other) || cuts(other, face))) {
          throw Error(`${name} intersects ${other.getMidpoint(new Vector3()).toArray()} at ${angle} degrees`);
        }
      }
    }
  }
}

test.each(details)("gondola %s supports stay inside the hull and carry the floor", detail => {
  const pieces = piecesOf("gondola", detail);
  const hull = triangles(hulls.gondola().pieces);
  const supports = pieces.filter(p => {
    if (p.kind !== "plate" || p.material !== "walnut") return false;
    const bounds = box(p);
    return bounds.max.y < 0.24 && bounds.getSize(new Vector3()).z > 0.5;
  });
  expect(supports).toHaveLength(6);
  for (const support of supports) {
    const bounds = box(support);
    const beams = triangles([support]);
    expect(hull.some(face => bounds.intersectsTriangle(face) && beams.some(beam => cuts(beam, face) || cuts(face, beam)))).toBe(false);
    const ray = new Ray(bounds.getCenter(new Vector3()), up.clone().negate());
    const hits = hull.filter(({ a, b, c }) => ray.intersectTriangle(a, b, c, false, new Vector3()));
    expect(hits).toHaveLength(2);
    const ends = beams.flatMap(({ a, b, c }) => [a, b, c]).filter(p => p.y === 0.19);
    expect(new Set(ends.map(p => p.toArray().join(","))).size).toBe(4);
    for (const end of ends) {
      const side = Math.sign(end.z);
      const across = new Ray(end, new Vector3(0, 0, side));
      const gap = Math.min(...hull.map(({ a, b, c }) => across.intersectTriangle(a, b, c, false, new Vector3())?.distanceTo(end) ?? Infinity));
      expect(gap).toBeLessThan(0.003);
    }
  }
});

test.each(details)("gondola %s has ten feet on the boards", detail => {
  const boxes = piecesOf("gondola", detail).filter(p => p.kind === "plate" && !p.facets).map(box);
  const floor = boxes.filter(b => b.max.x - b.min.x > 4 && b.max.y < 0.3);
  const feet = boxes.filter(b => b.min.y < 0.3 && b.max.y > 0.45 && b.max.y < 0.65);
  expect(feet).toHaveLength(10);
  for (const foot of feet) {
    const sole = foot.getCenter(new Vector3());
    sole.y = foot.min.y;
    expect(floor.some(board => board.clone().expandByScalar(0.001).containsPoint(sole))).toBe(true);
  }
});

test.each(details)("gondola %s clears the fork throughout the stroke", detail => {
  checkSwing(piecesOf("gondola", detail), "oar", -25, 25);
});

test.each(details)("gondola %s oar rests on the bearing throughout the stroke", detail => {
  const pieces = piecesOf("gondola", detail);
  const bearing = pieces.find(p => p.kind === "lathe" && p.material === "teak");
  const shaft = pieces.find(p => p.kind === "plate" && p.part?.name === "oar" && p.material === (detail === "near" ? "gold-foil" : "teak"));
  if (!bearing || !shaft || shaft.kind !== "plate" || !shaft.part) throw Error("Missing bearing or oar");
  const pivot = new Vector3(...shaft.part.pivot);
  const points = triangles([bearing]).flatMap(({ a, b, c }) => [a, b, c]);
  const underside = triangles([shaft]).find(face => face.getNormal(new Vector3()).y < -0.9);
  if (!underside) throw Error("Missing underside");
  const normal = underside.getNormal(new Vector3()).negate();
  const offset = normal.dot(pivot.clone().sub(underside.a));
  for (let angle = -25; angle <= 25; angle += 0.25) {
    const direction = normal.clone().applyAxisAngle(up, angle * Math.PI / 180);
    const gap = Math.min(...points.map(point => direction.dot(pivot.clone().sub(point)) - offset));
    expect(gap).toBeGreaterThanOrEqual(-0.000001);
    expect(gap).toBeLessThan(0.00001);
  }
});

test.each(details)("gondola %s packed bearing clears the underside by less than 0.1 mm", async detail => {
  const doc = await (await modelIo()).readBinary(await packModel(await modelOf("gondola", detail)));
  const nodes = doc.getRoot().listNodes();
  const oar = nodes.find(node => node.getName() === "oar");
  if (!oar) throw Error("Missing oar");
  const pivot = new Vector3(...oar.getTranslation());
  const crown: Vector3[] = [], underside: Triangle[] = [];
  for (const node of nodes) {
    const moving = node.getParentNode() === oar;
    const material = moving && detail === "near" ? "gold-foil" : "teak";
    const matrix = new Matrix4().fromArray(node.getWorldMatrix());
    for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
      if (primitive.getMaterial()?.getName() !== material) continue;
      const positions = primitive.getAttribute("POSITION");
      const indices = primitive.getIndices()?.getArray();
      if (!positions || !indices) throw Error("Missing geometry");
      const point = (i: number) => new Vector3().fromArray(positions.getElement(i, [])).applyMatrix4(matrix);
      if (!moving) {
        for (let i = 0; i < positions.getCount(); i++) {
          const p = point(i);
          if (p.distanceTo(pivot) < 0.06) crown.push(p);
        }
        continue;
      }
      for (let i = 0; i < indices.length; i += 3) {
        const face = new Triangle(point(indices[i]), point(indices[i + 1]), point(indices[i + 2]));
        if (face.getNormal(new Vector3()).y < -0.9 && face.getMidpoint(new Vector3()).distanceTo(pivot) < 0.6) underside.push(face);
      }
    }
  }
  for (let angle = -25; angle <= 25; angle += 0.25) {
    let gap = Infinity;
    for (const vertex of crown) {
      const p = vertex.clone().sub(pivot).applyAxisAngle(up, -angle * Math.PI / 180).add(pivot);
      const ray = new Ray(p.clone().sub(up), up);
      for (const { a, b, c } of underside) {
        const hit = ray.intersectTriangle(a, b, c, false, new Vector3());
        if (hit) gap = Math.min(gap, hit.y - p.y);
      }
    }
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(0.0001);
  }
});

test.each(details)("workboat %s forward posts reach the deck", detail => {
  const posts = piecesOf("electric-workboat", detail).filter(p => p.kind === "plate" && p.material === "teal" && p.frame.o[0] === 0.91);
  expect(posts).toHaveLength(2);
  const deck = triangles(hulls["electric-workboat"]().pieces);
  for (const post of posts) {
    const bounds = box(post);
    expect(deck.some(face => bounds.intersectsTriangle(face))).toBe(true);
  }
});

test.each(details)("workboat %s spins its propeller on the steered shaft", async detail => {
  const doc = await (await modelIo()).readBinary(await packModel(await modelOf("electric-workboat", detail)));
  const nodes = doc.getRoot().listNodes();
  const motor = nodes.find(n => n.getName() === "motor");
  const prop = nodes.find(n => n.getName() === "propeller");
  if (!motor || !prop) throw Error("Missing motor or propeller");
  expect(motor.listChildren()).toContain(prop);
  const axis = new Vector3(1, 0, 0);
  for (const angle of [-35, 0, 35]) {
    const steering = new Quaternion().setFromAxisAngle(up, angle * Math.PI / 180);
    motor.setRotation(steering.toArray());
    const hub = new Vector3(-3.39, 0.197, 0).sub(new Vector3(-2.96, 0.9, 0)).applyQuaternion(steering).add(new Vector3(-2.96, 0.9, 0));
    const casing = motor.getWorldMatrix();
    for (const spin of [0, Math.PI / 2, Math.PI, 2 * Math.PI]) {
      prop.setRotation(new Quaternion().setFromAxisAngle(axis, spin).toArray());
      expect(new Vector3(...prop.getWorldTranslation()).distanceTo(hub)).toBeLessThan(1e-6);
      const shaft = new Vector3(...prop.getWorldTranslation()).add(axis.clone().applyQuaternion(new Quaternion(...prop.getWorldRotation())));
      expect(shaft.distanceTo(hub.clone().add(axis.clone().applyQuaternion(steering)))).toBeLessThan(1e-6);
      expect(motor.getWorldMatrix()).toEqual(casing);
    }
  }
});

test.each(details)("ferry %s opens both doors through 90 degrees", detail => {
  const pieces = piecesOf("harbour-ferry", detail);
  checkSwing(pieces, "port-door", 0, 90);
  checkSwing(pieces, "starboard-door", -90, 0);
});
