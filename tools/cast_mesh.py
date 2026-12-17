"""Rebuild the three cropped CC0 meshes used for Mei On Street.
See docs/characters.md for upstream paths. Input and output lengths in dm.
"""

import sys, json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.sparse import coo_matrix

src = Path(sys.argv[1] if len(sys.argv) > 1 else ".cache/human")
out = Path("src/story/actors")
out.mkdir(exist_ok=True)
vertices, groups = [], {}
for line in (src / "base.obj").read_text().splitlines():
    words = line.split()
    if line.startswith("v "):
        vertices.append([float(v) for v in words[1:4]])
    if line.startswith("g "):
        group = groups.setdefault(words[1], [])
    if line.startswith("f "):
        group.append([int(w.split("/")[0]) - 1 for w in words[1:]])
base = np.asarray(vertices)
body = np.array(groups["body"])


def morph(name):
    v = base.copy()
    for line in (src / (name + ".target")).read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        i, x, y, z = line.split()[:4]
        v[int(i)] += [float(x), float(y), float(z)]
    return v


def crop(mask):
    quads = body[mask[body].all(axis=1)]
    idx, compact = np.unique(quads, return_inverse=True)
    return idx, compact.reshape(-1, 4)


def smooth(f, p):
    # One Catmull-Clark step on the control cage and all its poses together.
    n = len(p)

    def mapping(rows, cols, width):
        return coo_matrix(
            (np.ones(rows.size), (rows.ravel(), cols.ravel())),
            shape=(width, cols.max() + 1),
        ).tocsr()

    edges = np.sort(np.stack([f, np.roll(f, -1, axis=1)], axis=-1), axis=-1)
    e, link = np.unique(edges.reshape(-1, 2), axis=0, return_inverse=True)
    link = link.reshape(-1, 4)
    face = p[f].mean(axis=1)
    ef = mapping(link, np.repeat(np.arange(len(f)), 4), len(e))
    centres = p[e].mean(axis=1)
    edge = np.where(ef.sum(axis=1).A == 2, (ef @ face + 2 * centres) / 4, centres)
    ve = mapping(e, np.repeat(np.arange(len(e)), 2), n)
    vf = mapping(f, np.repeat(np.arange(len(f)), 4), n)
    degree = ve.sum(axis=1).A
    refined = ((vf @ face + 2 * (ve @ centres)) / degree + (degree - 3) * p) / degree
    refined = np.where(vf.sum(axis=1).A == degree, refined, p)
    child = np.stack(
        (
            f,
            n + link,
            np.repeat(np.arange(len(f))[:, None] + n + len(e), 4, axis=1),
            n + np.roll(link, 1, axis=1),
        ),
        axis=2,
    )
    return child.reshape(-1, 4), np.vstack((refined, edge, face))


def write(name, f, poses, ink):
    # Encode only the head or the hand and the part of the wrist under the cuff.
    tri = f[:, [0, 1, 2, 0, 2, 3]].reshape(-1)
    n = len(ink)
    assert n < 65536 and np.isfinite(poses).all() and np.max(abs(poses)) < 8.19
    target = out / (name + ".bin")
    with target.open("wb") as file:
        np.asarray([n, len(tri), len(poses)], dtype="<u4").tofile(file)
        np.round(poses * 4000).astype("<i2").tofile(file)
        tri.astype("<u2").tofile(file)
        np.clip(ink, 0, 255).astype("u1").tofile(file)
    print(
        name, n, "vertices", len(tri) // 3, "triangles", target.stat().st_size, "bytes"
    )


def normalized(a):
    return a / np.linalg.norm(a)


def make_hand():
    v = morph("woman")
    joint = {
        k[6:]: v[np.unique(f)].mean(0)
        for k, f in groups.items()
        if k.startswith("joint-")
    }
    wrist = joint["r-hand"]
    y = normalized(joint["r-finger-3-1"] - wrist)
    z = normalized(np.cross(joint["r-finger-5-1"] - joint["r-finger-2-1"], y))
    x = normalized(np.cross(y, z))
    axes = np.stack((x, y, z), axis=1)
    rest = (v - wrist) @ axes
    idx, quads = crop(
        (rest[:, 1] > -0.85)
        & (abs(rest[:, 0]) < 1.01)
        & (abs(rest[:, 2]) < 0.97)
        & (v[:, 0] < -2.78)
    )
    weights = json.loads((src / "weights.json").read_text())["weights"]
    w = np.zeros((len(v), 5, 3))
    for i in range(5):
        for k in range(3):
            for a, t in weights[f"finger{i+1}-{k+1}.R"]:
                w[a, i, k] = t
    w = w[idx]
    hand = rest[idx]

    def pose(bends, splay):
        result = hand.copy()
        for i in range(5):
            rot = np.eye(3)
            offset = np.zeros(3)
            for k in range(3):
                pivot = (joint[f"r-finger-{i+1}-{k+1}"] - wrist) @ axes
                # The thumb opposes the palm on an oblique axis.
                axis = (
                    np.array([0.69, 0.11, 0.71])
                    if i == 0
                    else np.array([1.0, 0.0, 0.0])
                )
                rel = Rotation.from_rotvec(np.deg2rad(bends[i][k]) * axis).as_matrix()
                if not k:
                    rel = (
                        Rotation.from_euler("z", splay[i], degrees=True).as_matrix()
                        @ rel
                    )
                offset += rot @ (pivot - rel @ pivot)
                rot = rot @ rel
                result += (hand @ rot.T + offset - hand) * w[:, i, k, None]
        return result

    spread = pose(
        [[5, 7, 7], [12, 10, 6], [13, 9, 6], [9, 8, 8], [9, 8, 8]], [7, 11, 4, -3, -9]
    )
    curl = pose(
        [
            [-21, -13, -14],
            [-14, -27, -5],
            [-23, -37, -15],
            [-31, -46, -17],
            [-37, -40, -21],
        ],
        [-13, 1, 2, 3, 5],
    )
    f, allposes = smooth(
        quads, np.hstack((spread, hand, curl, w.sum(axis=2), w[:, :, 2]))
    )
    poses = np.stack(np.split(allposes[:, :9], 3, axis=1))
    tip = allposes[:, 14:].max(axis=1)
    finger = allposes[:, 9:14].argmax(axis=1) + 1
    ink = np.column_stack((tip * 255, finger * 40, allposes[:, 9:14].max(axis=1) * 255))
    write("palm", f, poses, ink)


def make_head(artist=False):
    v = morph("woman" if artist else "man")
    if artist:
        # Align the eyes of both adult heads in the same working coordinates.
        v = (v - [0, 5.793, 1.101]) * [1.055, 1.12, 1.078] + [0, 7.02, 1.183]
    idx, f = crop((v[:, 1] > 5.17) & (abs(v[:, 0]) < 0.88))
    f, p = smooth(f, v[idx])
    x, y, z = p.T.copy()
    ax = abs(x)

    def gauss(xx, yy, w, h):
        return np.exp(-(((ax - xx) / w) ** 2) - ((y - yy) / h) ** 2) * np.clip(
            (z - 0.81) * 3.0, 0, 1
        )

    # A sharper bridge, fuller chin, more angular temples and asymmetric cheeks.
    p[:, 2] += 0.066 * gauss(0, 6.738, 0.102, 0.198) + 0.053 * gauss(
        0, 6.064, 0.26, 0.095
    )
    p[:, 2] -= 0.025 * gauss(0, 6.35, 0.35, 0.153)
    p[:, 0] *= (
        1
        + 0.079 * gauss(0.486, 6.28, 0.27, 0.265)
        + 0.024 * gauss(0.475, 6.81, 0.21, 0.21)
    )
    p[:, 1] += 0.027 * np.sign(x) * gauss(0.29, 7.161, 0.176, 0.079) + 0.018 * np.sign(
        x
    ) * gauss(0.214, 6.316, 0.075, 0.067)
    # The artist's colour zones follow the actual eyelids and lip relief.
    eye = gauss(0.314, 7.029, 0.208, 0.114)
    cheek = gauss(0.398, 6.783, 0.201, 0.126)
    lip = np.exp(
        -((ax / 0.243) ** 4) - ((y - 6.317 + 0.022 * (ax / 0.21) ** 2) / 0.078) ** 4
    ) * np.clip((z - 1.3) * 18, 0, 1)
    tint = np.tile(np.array([222.0, 159.0, 122.0]), (len(p), 1))
    tint -= eye[:, None] * [42, 45, 34]
    tint -= cheek[:, None] * [7, 31, 18]
    tint -= gauss(0.038, 6.616, 0.138, 0.097)[:, None] * [1, 27, 20]
    tint -= lip[:, None] * [35, 59, 37]
    tint -= np.clip((6.2 - y) * 2.0, 0, 0.7)[:, None] * [31, 46, 37]
    if artist:
        p[:, 0] *= 1 - 0.134 * gauss(0.455, 6.28, 0.35, 0.31)
        p[:, 2] -= 0.054 * gauss(0, 6.73, 0.103, 0.24)
        tint -= lip[:, None] * [6, 32, 12]
        tint += np.array([11.0, 8.0, 12.0])
    write("artist" if artist else "face", f, p[None, :, :], tint)


make_hand()
make_head()
make_head(True)
