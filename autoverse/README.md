# AUTOVERSE Motors – Car Showroom Website

A multi-page car showroom website built with plain HTML, CSS and JavaScript (no installation needed).
It shows **30 cars from 6 brands** (Tata, Hyundai, BMW, Mahindra, Audi, Kia) using the photos and details from `Car_details_.docx`.

## How to run
1. Unzip the folder.
2. Open `index.html` in a browser (double-click), **or** open the folder in VS Code and use the *Live Server* extension.

## Pages (hash links)
| Link | Page |
|---|---|
| `#home` | Home: sliding banner, quick search, brands, featured cars, EMI calculator, reviews |
| `#cars` | All cars: search, brand/body/fuel filters, price slider, sorting |
| `#car-1` … `#car-30` | Car details: photo, price, specifications, key features, EMI calculator |
| `#showroom` | Showroom: zoomable photo viewer and a box for the 3D showroom |
| `#compare` | Compare up to 3 cars (saved in your browser) |
| `#about` | About us |
| `#contact` | Test-drive / enquiry form with validation (saved in your browser) |

## Folder structure
```
autoverse/
├── index.html        page shell (header, footer)
├── css/style.css     all styles (colours at the top)
├── js/data.js        the 30 cars (edit this to change car details)
├── js/app.js         pages, router, filters, compare, EMI, forms
├── js/showroom.js    3D showroom (working: animation, X-ray view, parts details)
├── js/ferrari-model.js  the Ferrari 3D model stored as text (so no server is needed)
├── images/           car01.jpg … car30.jpg
└── models/           ferrari.glb (original model file) and space for more .glb files
```

## How to add a new car
1. Add a photo to `images/` (for example `car31.jpg`, about 900 px wide).
2. Copy one object in `js/data.js`, change the values, set `id: 31` and `image: "images/car31.jpg"`.
3. Refresh the browser. The car appears on every page.

## 3D showroom
Open `#showroom` (or `#showroom-17`). It needs an **internet connection**, because Three.js and the Draco decoder load from a CDN (see the script tags in `index.html`). No web server is needed: the model is stored in `js/ferrari-model.js`.

What it does:
- On opening, a cinematic animation plays once (turn, parts fly apart, X-ray, assemble, inside view), then the car stays in **X-ray parts view**.
- Touch or click any part to see its name label and details card; double-tap to separate it.
- Buttons: Play animation, X-ray view, Explode all, Assemble, Hide body, Reset, Full screen, Auto-rotate, camera angles (3/4, Front, Side, Rear, Top, Inside), paint colours, wheel finishes, lighting.
- The X-ray glow uses the selected car's paint colour (`color` in `js/data.js`).

### Show each car with its own 3D model (for example a Tata car)
Put each car's model in `models/` named `car-<id>.glb` (id from `js/data.js`: Nexon = 1, Punch = 2, Altroz = 3, Harrier = 4, Safari = 5), then run `python build_models.py` and refresh. Choosing that car in the Showroom page loads its own model. Cars without a model show the demo Ferrari.

### Use a real car model (.glb)
The demo uses a Ferrari model for every car. To show a real car:
1. Download a `.glb` model of that car (for example from Sketchfab, filter "Downloadable", and check the licence).
2. Open the Showroom page, find **Real car model (.glb)** in the side panel, and choose the file. It loads at once (works by double-click, no server needed). **Use demo Ferrari** switches back.
3. To keep a model for a car permanently, put the file in `models/` and add it to `MODELS` at the top of the bottom section of `js/showroom.js`, for example `const MODELS = { 1: "models/nexon.glb" };`. This needs Live Server or a web host, because browsers block files opened by double-click.

Notes:
- Paint colour works best when the body mesh is named `body` (otherwise the largest mesh is painted). Wheel finishes need meshes with "rim" or "wheel" in their names.
- The inside camera is placed using a part named `steering_wheel`; other models may need the position adjusted in `js/showroom.js`.
- A model can only be taken apart if it contains separate parts (engine, doors, seats). The demo Ferrari groups parts by material.

## Remaining work for Person 2
1. Find downloadable `.glb` models with separate parts (engine, doors, bonnet, seats, chassis) and check each licence.
2. Add a per-car model lookup in `js/showroom.js` and a `INFO` entry for each new part name (print node names with `console.log` while developing).
3. Test on a phone and with Live Server, and keep the test checklist in `person2-remaining-work.md`.

## Notes
- Prices and specifications come from the supplied document and are approximate. Confirm with a dealer.
- Phone number, address and customer reviews are placeholders. Replace them with real details.
- Contact enquiries and compare picks are saved in the browser (localStorage), not on a server.
