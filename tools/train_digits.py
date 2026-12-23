"""Rebuild public/pendigits.bin with Python, numpy, opencv-python and gzip.

Source: E. Alpaydin and F. Alimoglu (1996), Pen-Based Recognition of
Handwritten Digits, UCI Machine Learning Repository, https://doi.org/10.24432/C5MG6K
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
The trained weights derive from augmented rasterizations of the original strokes.
"""

import io
import os
from pathlib import Path
import re
import shutil
import subprocess
from urllib.request import urlopen
from zipfile import ZipFile

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import cv2
import numpy as np

SOURCE = "https://archive.ics.uci.edu/static/public/81/pen+based+recognition+of+handwritten+digits.zip"
GZIP = shutil.which("gzip") or "C:/Program Files/Git/usr/bin/gzip.exe"
rng = np.random.default_rng(81)


def rasterize(strokes, augment):
    points = np.concatenate(strokes)
    center = (points.min(axis=0) + points.max(axis=0)) / 2
    # Match the site's 16x16 window, 12-unit span, and 2-unit pen.
    scale = 96 / np.ptp(points, axis=0).max()
    transform = np.diag([scale, -scale])
    width = 15
    if augment:
        transform = transform @ (np.eye(2) + rng.normal(0, .09, (2, 2)))
        width = int(rng.integers(12, 19))
    paths = [np.rint((stroke - center) @ transform + 63.5).astype(np.int32) for stroke in strokes]
    canvas = np.zeros((128, 128), np.uint8)
    cv2.polylines(canvas, paths, False, 255, width)
    return cv2.resize(canvas, (16, 16), interpolation=cv2.INTER_AREA).flatten()


def load(archive, split, copies=1):
    compressed = archive.read(f"pendigits-orig.{split}.Z")
    data = subprocess.check_output([GZIP, "-dc"], input=compressed).decode()
    samples, labels = [], []
    for digit in data.split(".SEGMENT DIGIT")[1:]:
        label = int(digit.split('"')[1])
        strokes = [np.fromstring(path, sep=" ").reshape(-1, 2)
                   for path in re.findall(r"\.PEN_DOWN(.*?)\.PEN_UP", digit, re.S)]
        for i in range(copies):
            samples.append(rasterize(strokes, i > 0))
            labels.append(label)
    return np.array(samples, np.float32) / 255, np.array(labels)


def train(x, labels):
    def weights(n, m):
        return rng.normal(0, np.sqrt(2 / n), (n, m)).astype(np.float32)

    w, b = weights(256, 96), np.zeros(96, np.float32)
    v, c = weights(96, 10), np.zeros(10, np.float32)
    params = [w, b, v, c]
    mean = [np.zeros_like(p) for p in params]
    variance = [np.zeros_like(p) for p in params]
    step = 0
    for epoch in range(25):
        order = rng.permutation(len(x))
        for start in range(0, len(x), 128):
            sel = order[start:start + 128]
            batch = x[sel]
            h = np.maximum(0, batch @ w + b)
            h *= (rng.random(h.shape) >= .15) / .85
            scores = h @ v + c
            grad = np.exp(scores - scores.max(axis=1, keepdims=True))
            grad /= grad.sum(axis=1, keepdims=True)
            grad[np.arange(len(sel)), labels[sel]] -= 1
            grad /= len(sel)
            dh = (grad @ v.T) * (h > 0) / .85
            grads = [batch.T @ dh, dh.sum(axis=0), h.T @ grad, grad.sum(axis=0)]
            step += 1
            rate = (.002 if epoch < 20 else .0005) * np.sqrt(1 - .999**step) / (1 - .9**step)
            for p, m, s, g in zip(params, mean, variance, grads):
                m[:] = .9 * m + .1 * g
                s[:] = .999 * s + .001 * g * g
                p -= rate * m / (np.sqrt(s) + 1e-8)
    return params


if __name__ == "__main__":
    with urlopen(SOURCE, timeout=30) as response, ZipFile(io.BytesIO(response.read())) as data:
        w, b, v, c = train(*load(data, "tra", 6))
        images, labels = load(data, "tes")
    predicted = (np.maximum(0, images @ w + b) @ v + c).argmax(axis=1)
    print(f"Held-out writers: {(predicted == labels).mean():.2%} of {len(labels)} digits")
    target = Path(__file__).resolve().parents[1] / "public" / "pendigits.bin"
    np.concatenate([w.T.ravel(), b, v.T.ravel(), c]).astype("<f4").tofile(target)
