"""Builds components/data-thumbs/tracingGlobe.ts: the Tracing Origins globe (land, routes, origins,
museums). Run again when the objects change:
    python3 scripts/build-tracing-globe.py [path/to/colonial-museum-routes/web]
Default input: the colonial-museum-routes repo next to this one."""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', '..', 'colonial-museum-routes/web')
OUT = os.path.join(HERE, '..', 'components', 'data-thumbs', 'tracingGlobe.ts')

L0, P0, R = math.radians(15), math.radians(28), 100.0
def proj(lon, lat):
    l, p = math.radians(lon), math.radians(lat)
    c = math.sin(P0)*math.sin(p) + math.cos(P0)*math.cos(p)*math.cos(l-L0)
    x = R*math.cos(p)*math.sin(l-L0); y = -R*(math.cos(P0)*math.sin(p) - math.sin(P0)*math.cos(p)*math.cos(l-L0))
    return x, y, c >= 0
def ring_d(coords, step=4):
    pts = coords[::step] + [coords[-1]]
    out, pen = [], False
    for lon, lat in pts:
        x, y, vis = proj(lon, lat)
        if vis:
            out.append(("L" if pen else "M") + f"{x:.0f} {y:.0f}"); pen = True
        else: pen = False
    return "".join(out) if len(out) > 2 else ""
geo = json.load(open(f"{W}/public/countries.geojson"))
land = []
for f in geo["features"]:
    g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    for poly in polys:
        if len(poly[0]) < 20: continue
        d = ring_d(poly[0])
        if d: land.append(d + "Z")
data = json.load(open(f"{W}/src/data/objects.json"))
mus = data["museums"]
def gc(a, b, n=12):
    (lo1, la1), (lo2, la2) = [(math.radians(x), math.radians(y)) for x, y in (a, b)]
    v1 = (math.cos(la1)*math.cos(lo1), math.cos(la1)*math.sin(lo1), math.sin(la1))
    v2 = (math.cos(la2)*math.cos(lo2), math.cos(la2)*math.sin(lo2), math.sin(la2))
    dot = max(-1, min(1, sum(i*j for i, j in zip(v1, v2)))); om = math.acos(dot)
    if om < 1e-6: return []
    pts = []
    for i in range(n+1):
        t = i/n; s1 = math.sin((1-t)*om)/math.sin(om); s2 = math.sin(t*om)/math.sin(om)
        v = [s1*p + s2*q for p, q in zip(v1, v2)]
        pts.append((math.degrees(math.atan2(v[1], v[0])), math.degrees(math.asin(v[2]))))
    return pts
seen, lines, dots = set(), {}, {}
for o in data["objects"]:
    if o.get("originLat") is None: continue
    m = o["sourceMuseum"]; key = (round(o["originLat"]), round(o["originLon"]), m)
    if key in seen: continue
    seen.add(key)
    pts = gc((o["originLon"], o["originLat"]), (mus[m]["lon"], mus[m]["lat"]))
    d, pen = "", False
    for lon, lat in pts:
        x, y, vis = proj(lon, lat)
        if vis: d += ("L" if pen else "M") + f"{x:.0f} {y:.0f}"; pen = True
        else: pen = False
    if d: lines.setdefault(m, []).append(d)
    x, y, vis = proj(o["originLon"], o["originLat"])
    if vis: dots.setdefault(m, []).append(f"{x:.1f},{y:.1f}")
mdots = {m: proj(v["lon"], v["lat"])[:2] for m, v in mus.items()}
with open(OUT, "w") as f:
    f.write("// Generated from the colonial-museum-routes repo (web/src/data/objects.json + web/public/countries.geojson,\n")
    f.write("// Natural Earth, public domain) by a one-off script: the globe of Tracing Origins, orthographic,\n")
    f.write("// centered 15°E 28°N, radius 100. One line per origin (rounded to 1°) and museum.\n\n")
    f.write(f"export const LAND = {json.dumps(''.join(land))};\n\n")
    f.write("export const ROUTES: Record<string, string> = " + json.dumps({m: "".join(v) for m, v in lines.items()}) + ";\n\n")
    f.write("export const ORIGINS: Record<string, string[]> = " + json.dumps(dots) + ";\n\n")
    f.write("export const MUSEUM_POINTS: Record<string, [number, number]> = " + json.dumps({m: [round(x,1), round(y,1)] for m,(x,y) in mdots.items()}) + ";\n")
    f.write(f"\nexport const PIECES = {len(data['objects'])};\n")
print(len(land), {m: len(v) for m, v in lines.items()}, len(data["objects"]))
