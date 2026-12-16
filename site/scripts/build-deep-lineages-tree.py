"""Builds components/data-thumbs/deepLineagesTree.ts: the radial family tree of Deep Lineages
(same hierarchy and d3.cluster-like layout as its Tree view). Run again when the dinosaur data changes:
    python3 scripts/build-deep-lineages-tree.py [path/to/deep-lineages/data/processed]
Default input: the deep-lineages repo next to this one."""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', '..', 'deep-lineages/data/processed')
OUT = os.path.join(HERE, '..', 'components', 'data-thumbs', 'deepLineagesTree.ts')

fams = json.load(open(f"{D}/families.json")); gen = json.load(open(f"{D}/genera.json"))
WELL = {"Dinosauria","Saurischia","Theropoda","Sauropodomorpha","Sauropoda","Ornithischia","Ornithopoda","Ceratopsia","Thyreophora","Ankylosauria","Stegosauria","Coelurosauria","Tetanurae"}
def ancestry(f):
    p = list(gen.get(f, {}).get("path") or [])
    if "Theropoda" in p:
        i = p.index("Theropoda")
        if i > 0 and p[i-1] == "Dinosauria": p.insert(i, "Saurischia")
    return p or [f]
def fpath(f):
    p = ancestry(f)
    return p[p.index("Dinosauria"):] if "Dinosauria" in p else ["Dinosauria", f]
root = {"name": "Dinosauria", "ch": []}
def child(par, name):
    for c in par["ch"]:
        if c["name"] == name and "genus" not in c: return c
    c = {"name": name, "ch": []}; par["ch"].append(c); return c
for f in fams:
    cur = root
    for n in fpath(f["family"])[1:]: cur = child(cur, n)
    cur["family"] = f
    for g in gen.get(f["family"], {}).get("genera", []):
        at = cur
        for b in g.get("below") or []: at = child(at, b["name"])
        at["ch"].append({"name": g["genus"], "ch": [], "genus": True})
def simplify(n, isroot=False):
    if not n["ch"]: return n
    kids = [simplify(k) for k in n["ch"]]
    if len(kids) == 1 and "family" not in n and not isroot and kids[0]["ch"]:
        inner = kids[0]
        if n["name"] in WELL and inner["name"] not in WELL and "family" not in inner:
            return {**inner, "name": n["name"]}
        return inner
    return {**n, "ch": kids}
root = simplify(root, True)
# d3.cluster
leaves = []
def walk(n, par):
    n["par"] = par
    if not n["ch"]:
        n["h"] = 0; leaves.append(n); return
    for k in n["ch"]: walk(k, n)
    n["h"] = 1 + max(k["h"] for k in n["ch"])
walk(root, None)
sep = lambda a, b: 1 if a["par"] is b["par"] else 1.8
x = 0; prev = None
for l in leaves:
    if prev is not None: x += sep(l, prev)
    l["x"] = x; prev = l
def setx(n):
    if n["ch"]:
        for k in n["ch"]: setx(k)
        n["x"] = sum(k["x"] for k in n["ch"]) / len(n["ch"])
setx(root)
x0 = leaves[0]["x"] - sep(leaves[0], leaves[-1]) / 2; x1 = leaves[-1]["x"] + sep(leaves[-1], leaves[0]) / 2
RT, R0 = 70.0, 15.0
def place(n):
    n["a"] = (n["x"] - x0) / (x1 - x0) * 2 * math.pi
    y = (1 - n["h"] / root["h"]) * RT
    n["r"] = y if n is root else R0 + y * (RT - R0) / RT
    for k in n["ch"]: place(k)
place(root)
pt = lambda a, r: (r * math.sin(a), -r * math.cos(a))
f1 = lambda v: f"{v:.1f}".replace(".0", "") if abs(v) >= 0 else ""
parts = []
def links(n):
    if n["par"] is not None:
        xa, ya = pt(n["a"], n["par"]["r"]); xb, yb = pt(n["a"], n["r"])
        parts.append(f"M{xa:.1f} {ya:.1f}L{xb:.1f} {yb:.1f}")
    if len(n["ch"]) > 1:
        a0 = min(k["a"] for k in n["ch"]); a1 = max(k["a"] for k in n["ch"]); r = n["r"]
        xa, ya = pt(a0, r); xb, yb = pt(a1, r)
        parts.append(f"M{xa:.1f} {ya:.1f}A{r:.1f} {r:.1f} 0 {1 if a1-a0 > math.pi else 0} 1 {xb:.1f} {yb:.1f}")
    for k in n["ch"]: links(k)
links(root)
step = 2 * math.pi / (x1 - x0)
def fleaves(n):
    return [n] if not n["ch"] else [l for k in n["ch"] for l in fleaves(k)]
arcs = []
def famarcs(n):
    if "family" in n:
        ls = fleaves(n); a0 = min(l["a"] for l in ls) - step/2; a1 = max(l["a"] for l in ls) + step/2
        f = n["family"]; d = (f.get("pbdb") or {}).get("diet")
        diet = "herb" if d == "herbivore" else "carn" if d == "carnivore" else "other"
        arcs.append((round(a0, 4), round(a1, 4), diet, f["lineage"]))
        return
    for k in n["ch"]: famarcs(k)
famarcs(root)
lin = {}
for a0, a1, _, L in arcs:
    lo, hi = lin.get(L, (9, -9)); lin[L] = (min(lo, a0), max(hi, a1))
LABEL = {"theropoda": "Theropods", "sauropodomorpha": "Sauropodomorphs", "ornithischia": "Ornithischians"}
with open(OUT, "w") as o:
    o.write("// Generated from the deep-lineages repo (data/processed/families.json + genera.json) by a one-off\n")
    o.write("// script: the family tree of its Tree view, laid out like d3.cluster, in a -100..100 viewBox.\n")
    o.write(f"// {len(leaves)} genera, {len(arcs)} families. Angles in radians, 0 = top, clockwise.\n\n")
    o.write(f"export const TREE_LINKS = \"{''.join(parts)}\";\n\n")
    o.write("export const FAMILY_ARCS: [number, number, \"herb\" | \"carn\" | \"other\"][] = [\n")
    for a0, a1, d, _ in arcs: o.write(f"  [{a0}, {a1}, \"{d}\"],\n")
    o.write("];\n\nexport const LINEAGE_ARCS: [number, number, string][] = [\n")
    for L, (a0, a1) in lin.items(): o.write(f"  [{round(a0,4)}, {round(a1,4)}, \"{LABEL[L]}\"],\n")
    o.write("];\n")
print(len(leaves), len(arcs), len("".join(parts)))
