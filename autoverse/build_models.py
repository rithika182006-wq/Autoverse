"""
Adds real 3D car models to the site so they work even when index.html is opened by double-click.

HOW TO USE
1. Put each car's model in the models/ folder and name it car-<id>.glb
   (the id is the car's number in js/data.js, for example car-1.glb for the Tata Nexon, car-4.glb for the Tata Harrier).
2. Run:  python build_models.py
3. Refresh the site. Select the car in the Showroom page and its own 3D model loads.

Keep each model under about 8 MB, because it is stored inside js/models.js.
"""
import base64, glob, os, re

here = os.path.dirname(os.path.abspath(__file__))
entries = {}
for path in sorted(glob.glob(os.path.join(here, "models", "car-*.glb"))):
    m = re.match(r"car-0*(\d+)\.glb$", os.path.basename(path))
    if not m:
        continue
    with open(path, "rb") as f:
        entries[int(m.group(1))] = base64.b64encode(f.read()).decode()
    print("added", os.path.basename(path), "for car id", m.group(1))

lines = ["// 3D models for individual cars (made by build_models.py). Do not edit by hand.",
         "const MODEL_DATA = {"]
lines += ['  %d: "%s",' % (k, v) for k, v in sorted(entries.items())]
lines.append("};")
with open(os.path.join(here, "js", "models.js"), "w") as f:
    f.write("\n".join(lines) + "\n")
print("Done:", len(entries), "model(s) written to js/models.js")
