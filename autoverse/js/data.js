// Car data for AUTOVERSE. Every page reads from this one list.
// To add a car: copy one object, change the values and put its photo in images/.
// Prices are approximate ex-showroom ranges from the supplied Car_details document (min/max in lakh rupees).
const CARS = [
 {
  "id": 1,
  "brand": "Tata",
  "name": "Nexon",
  "body": "SUV",
  "price": "₹7.40–14.52 lakh",
  "min": 7.4,
  "max": 14.52,
  "engine": "1.2L Turbo Petrol / 1.5L Diesel",
  "capacity": "",
  "fuel": [
   "Petrol",
   "Diesel",
   "CNG"
  ],
  "transmission": "Manual / AMT / DCA",
  "seating": "5",
  "features": [
   "Sunroof",
   "touchscreen",
   "360° camera",
   "ventilated seats (select variants)"
  ],
  "image": "images/car01.jpg",
  "color": "#8a8a5a",
  "description": "The Tata Nexon is an SUV with sunroof, touchscreen and 360° camera."
 },
 {
  "id": 2,
  "brand": "Tata",
  "name": "Punch",
  "body": "SUV",
  "price": "₹5.75–10.77 lakh",
  "min": 5.75,
  "max": 10.77,
  "engine": "1.2L Petrol",
  "capacity": "",
  "fuel": [
   "Petrol",
   "CNG"
  ],
  "transmission": "Manual / AMT",
  "seating": "5",
  "features": [
   "Touchscreen",
   "sunroof (select variants)",
   "rear camera",
   "safety features"
  ],
  "image": "images/car02.jpg",
  "color": "#25b8e8",
  "description": "The Tata Punch is an SUV with touchscreen, sunroof (select variants) and rear camera."
 },
 {
  "id": 3,
  "brand": "Tata",
  "name": "Altroz",
  "body": "Hatchback",
  "price": "₹6–10.90 lakh",
  "min": 6.0,
  "max": 10.9,
  "engine": "1.2L Petrol / 1.5L Diesel",
  "capacity": "",
  "fuel": [
   "Petrol",
   "Diesel",
   "CNG"
  ],
  "transmission": "Manual / DCA (variant dependent)",
  "seating": "5",
  "features": [
   "Touchscreen",
   "digital cluster",
   "sunroof (select variants)",
   "360° camera"
  ],
  "image": "images/car03.jpg",
  "color": "#b9a58a",
  "description": "The Tata Altroz is a hatchback with touchscreen, digital cluster and sunroof (select variants)."
 },
 {
  "id": 4,
  "brand": "Tata",
  "name": "Harrier",
  "body": "SUV",
  "price": "₹13–26.11 lakh",
  "min": 13.0,
  "max": 26.11,
  "engine": "2.0L Kryotec Diesel",
  "capacity": "",
  "fuel": [
   "Diesel"
  ],
  "transmission": "Manual / Automatic",
  "seating": "5",
  "features": [
   "ADAS",
   "panoramic sunroof",
   "360° camera",
   "premium infotainment"
  ],
  "image": "images/car04.jpg",
  "color": "#c5d82e",
  "description": "The Tata Harrier is an SUV with ADAS, panoramic sunroof and 360° camera."
 },
 {
  "id": 5,
  "brand": "Tata",
  "name": "Safari",
  "body": "SUV",
  "price": "₹13.40–26.91 lakh",
  "min": 13.4,
  "max": 26.91,
  "engine": "2.0L Kryotec Diesel",
  "capacity": "",
  "fuel": [
   "Diesel"
  ],
  "transmission": "Manual / Automatic",
  "seating": "6 / 7",
  "features": [
   "Panoramic sunroof",
   "ADAS",
   "ventilated seats",
   "360° camera"
  ],
  "image": "images/car05.jpg",
  "color": "#9b7458",
  "description": "The Tata Safari is an SUV with panoramic sunroof, ADAS and ventilated seats."
 },
 {
  "id": 6,
  "brand": "Hyundai",
  "name": "Creta",
  "body": "SUV",
  "price": "₹10.91–20.46 lakh",
  "min": 10.91,
  "max": 20.46,
  "engine": "1.5L Petrol / 1.5L Turbo Petrol / 1.5L Diesel",
  "capacity": "",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "MT / IVT / DCT / AT",
  "seating": "5",
  "features": [
   "ADAS",
   "panoramic sunroof",
   "ventilated seats",
   "dual displays"
  ],
  "image": "images/car06.jpg",
  "color": "#2b2f2c",
  "description": "The Hyundai Creta is an SUV with ADAS, panoramic sunroof and ventilated seats."
 },
 {
  "id": 7,
  "brand": "Hyundai",
  "name": "Venue",
  "body": "SUV",
  "price": "₹8–15.83 lakh",
  "min": 8.0,
  "max": 15.83,
  "engine": "1.2L Petrol / 1.0L Turbo Petrol / 1.5L Diesel",
  "capacity": "",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "MT / DCT / AT (engine dependent)",
  "seating": "5",
  "features": [
   "Touchscreen",
   "sunroof",
   "connected-car technology",
   "rear camera"
  ],
  "image": "images/car07.jpg",
  "color": "#4a4aa8",
  "description": "The Hyundai Venue is an SUV with touchscreen, sunroof and connected-car technology."
 },
 {
  "id": 8,
  "brand": "Hyundai",
  "name": "Exter",
  "body": "SUV",
  "price": "₹5.81–9.65 lakh",
  "min": 5.81,
  "max": 9.65,
  "engine": "1.2L Petrol",
  "capacity": "",
  "fuel": [
   "Petrol",
   "CNG"
  ],
  "transmission": "Manual / AMT",
  "seating": "5",
  "features": [
   "Dashcam",
   "sunroof",
   "touchscreen",
   "rear camera"
  ],
  "image": "images/car08.jpg",
  "color": "#a99c86",
  "description": "The Hyundai Exter is an SUV with dashcam, sunroof and touchscreen."
 },
 {
  "id": 9,
  "brand": "Hyundai",
  "name": "i20",
  "body": "Hatchback",
  "price": "₹6–10.68 lakh",
  "min": 6.0,
  "max": 10.68,
  "engine": "1.2L Petrol",
  "capacity": "",
  "fuel": [
   "Petrol"
  ],
  "transmission": "Manual / IVT",
  "seating": "5",
  "features": [
   "Bose audio",
   "touchscreen",
   "sunroof (select variants)",
   "connected features"
  ],
  "image": "images/car09.jpg",
  "color": "#d6202a",
  "description": "The Hyundai i20 is a hatchback with bose audio, touchscreen and sunroof (select variants)."
 },
 {
  "id": 10,
  "brand": "Hyundai",
  "name": "Verna",
  "body": "Sedan",
  "price": "₹10.99–18.46 lakh",
  "min": 10.99,
  "max": 18.46,
  "engine": "1.5L Petrol / 1.5L Turbo Petrol",
  "capacity": "",
  "fuel": [
   "Petrol"
  ],
  "transmission": "Manual / IVT / DCT",
  "seating": "5",
  "features": [
   "ADAS",
   "dual displays",
   "ventilated seats",
   "electric sunroof"
  ],
  "image": "images/car10.jpg",
  "color": "#1b1b1d",
  "description": "The Hyundai Verna is a sedan with ADAS, dual displays and ventilated seats."
 },
 {
  "id": 11,
  "brand": "BMW",
  "name": "2 Series Gran Coupe",
  "body": "Sedan",
  "price": "₹45.80–48.20 lakh",
  "min": 45.8,
  "max": 48.2,
  "engine": "1.5L TwinPower Turbo Petrol",
  "capacity": "1,499 cc · 156 hp",
  "fuel": [
   "Petrol"
  ],
  "transmission": "7-speed DCT",
  "seating": "5",
  "features": [
   "BMW Curved Display",
   "panoramic sunroof",
   "ambient lighting",
   "M Sport styling"
  ],
  "image": "images/car11.jpg",
  "color": "#1f3fbf",
  "description": "The BMW 2 Series Gran Coupe is a sedan with BMW Curved Display, panoramic sunroof and ambient lighting."
 },
 {
  "id": 12,
  "brand": "BMW",
  "name": "X1 Long Wheelbase",
  "body": "SUV",
  "price": "Approx. ₹50.40 lakh",
  "min": 50.4,
  "max": 50.4,
  "engine": "1.5L TwinPower Turbo Petrol",
  "capacity": "1,499 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "7-speed DCT",
  "seating": "5",
  "features": [
   "Panoramic sunroof",
   "curved display",
   "digital key",
   "adaptive LED headlights",
   "spacious rear cabin"
  ],
  "image": "images/car12.jpg",
  "color": "#7b838c",
  "description": "The BMW X1 Long Wheelbase is an SUV with panoramic sunroof, curved display and digital key."
 },
 {
  "id": 13,
  "brand": "BMW",
  "name": "3 Series Long Wheelbase",
  "body": "Sedan",
  "price": "₹62.70–64.20 lakh",
  "min": 62.7,
  "max": 64.2,
  "engine": "2.0L TwinPower Turbo (variant dependent)",
  "capacity": "Approx. 1,995–1,998 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Automatic",
  "seating": "5",
  "features": [
   "Luxury leather seats",
   "panoramic sunroof",
   "digital display",
   "ambient lighting",
   "premium audio"
  ],
  "image": "images/car13.jpg",
  "color": "#4b4d52",
  "description": "The BMW 3 Series Long Wheelbase is a sedan with luxury leather seats, panoramic sunroof and digital display."
 },
 {
  "id": 14,
  "brand": "BMW",
  "name": "X5",
  "body": "SUV",
  "price": "Approx. ₹96.90 lakh – 1.12 crore",
  "min": 96.9,
  "max": 112.0,
  "engine": "3.0L TwinPower Turbo Inline-6",
  "capacity": "Approx. 2,993–2,998 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "8-speed Automatic",
  "seating": "5",
  "features": [
   "xDrive AWD",
   "panoramic sunroof",
   "BMW Live Cockpit",
   "adaptive suspension",
   "advanced driver assistance"
  ],
  "image": "images/car14.jpg",
  "color": "#eceef0",
  "description": "The BMW X5 is an SUV with xDrive AWD, panoramic sunroof and BMW Live Cockpit."
 },
 {
  "id": 15,
  "brand": "BMW",
  "name": "X7",
  "body": "SUV",
  "price": "Approx. ₹1.26–1.39 crore",
  "min": 126.0,
  "max": 139.0,
  "engine": "3.0L TwinPower Turbo Inline-6",
  "capacity": "Approx. 2,993–2,998 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "8-speed Automatic",
  "seating": "6 / 7",
  "features": [
   "Panoramic Sky Lounge roof",
   "three-row seating",
   "crystal gear selector",
   "air suspension",
   "premium sound system"
  ],
  "image": "images/car15.jpg",
  "color": "#d9dde2",
  "description": "The BMW X7 is an SUV with panoramic Sky Lounge roof, three-row seating and crystal gear selector."
 },
 {
  "id": 16,
  "brand": "Mahindra",
  "name": "Scorpio-N",
  "body": "SUV",
  "price": "₹13.69–25.49 lakh",
  "min": 13.69,
  "max": 25.49,
  "engine": "2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel",
  "capacity": "1,997 cc / 2,184 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "6-speed Manual / Automatic",
  "seating": "6 / 7",
  "features": [
   "4XPLOR 4WD",
   "terrain modes",
   "touchscreen",
   "connected technology",
   "sunroof (selected variants)"
  ],
  "image": "images/car16.jpg",
  "color": "#c42a22",
  "description": "The Mahindra Scorpio-N is an SUV with 4XPLOR 4WD, terrain modes and touchscreen."
 },
 {
  "id": 17,
  "brand": "Mahindra",
  "name": "Thar",
  "body": "SUV",
  "price": "₹10.32–18.99 lakh",
  "min": 10.32,
  "max": 18.99,
  "engine": "2.0L mStallion Petrol / 2.2L mHawk Diesel / 1.5L Diesel (select variants)",
  "capacity": "1,497 cc / 1,997 cc / 2,184 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / Automatic",
  "seating": "4",
  "features": [
   "4x4 capability (selected variants)",
   "removable roof options",
   "off-road hardware",
   "touchscreen infotainment"
  ],
  "image": "images/car17.jpg",
  "color": "#b3201b",
  "description": "The Mahindra Thar is an SUV with 4x4 capability (selected variants), removable roof options and off-road hardware."
 },
 {
  "id": 18,
  "brand": "Mahindra",
  "name": "XUV700",
  "body": "SUV",
  "price": "Approx. ₹13.99–25.94 lakh",
  "min": 13.99,
  "max": 25.94,
  "engine": "2.0L mStallion Turbo Petrol / 2.2L mHawk Diesel",
  "capacity": "1,997 cc / 2,198 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "6-speed Manual / Automatic",
  "seating": "5 / 7",
  "features": [
   "Dual HD screens",
   "ADAS",
   "panoramic sunroof",
   "360-degree camera",
   "connected car technology"
  ],
  "image": "images/car18.jpg",
  "color": "#c5aa86",
  "description": "The Mahindra XUV700 is an SUV with dual HD screens, ADAS and panoramic sunroof."
 },
 {
  "id": 19,
  "brand": "Mahindra",
  "name": "XUV 3XO",
  "body": "SUV",
  "price": "₹7.79–15.04 lakh",
  "min": 7.79,
  "max": 15.04,
  "engine": "1.2L Turbo Petrol / 1.5L Diesel",
  "capacity": "1,197 cc / 1,497 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "6-speed Manual / Automatic",
  "seating": "5",
  "features": [
   "Panoramic sunroof",
   "twin 10.25-inch displays",
   "Harman Kardon audio",
   "360-degree camera",
   "ADAS"
  ],
  "image": "images/car19.jpg",
  "color": "#f2c400",
  "description": "The Mahindra XUV 3XO is an SUV with panoramic sunroof, twin 10.25-inch displays and harman Kardon audio."
 },
 {
  "id": 20,
  "brand": "Mahindra",
  "name": "Bolero",
  "body": "SUV",
  "price": "₹8.57–9.99 lakh",
  "min": 8.57,
  "max": 9.99,
  "engine": "1.5L mHawk75 Diesel",
  "capacity": "1,493 cc",
  "fuel": [
   "Diesel"
  ],
  "transmission": "5-speed Manual",
  "seating": "7 (including jump seats)",
  "features": [
   "Rugged body-on-frame construction",
   "rear-wheel drive",
   "digital instrument cluster",
   "practical cabin"
  ],
  "image": "images/car20.jpg",
  "color": "#e6e6e0",
  "description": "The Mahindra Bolero is an SUV with rugged body-on-frame construction, rear-wheel drive and digital instrument cluster."
 },
 {
  "id": 21,
  "brand": "Audi",
  "name": "Q3",
  "body": "SUV",
  "price": "Approx. ₹43.67–55.99 lakh",
  "min": 43.67,
  "max": 55.99,
  "engine": "2.0L TFSI Turbo Petrol",
  "capacity": "1,984 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "7-speed S tronic DCT",
  "seating": "5",
  "features": [
   "Quattro AWD",
   "virtual cockpit",
   "panoramic sunroof",
   "LED headlights",
   "premium infotainment"
  ],
  "image": "images/car21.jpg",
  "color": "#d9772a",
  "description": "The Audi Q3 is an SUV with quattro AWD, virtual cockpit and panoramic sunroof."
 },
 {
  "id": 22,
  "brand": "Audi",
  "name": "Q5",
  "body": "SUV",
  "price": "₹65.55–70.73 lakh",
  "min": 65.55,
  "max": 70.73,
  "engine": "2.0L TFSI Turbo Petrol",
  "capacity": "1,984 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "7-speed S tronic",
  "seating": "5",
  "features": [
   "Quattro AWD",
   "virtual cockpit",
   "panoramic sunroof",
   "Audi Drive Select",
   "premium sound system"
  ],
  "image": "images/car22.jpg",
  "color": "#f0f0f0",
  "description": "The Audi Q5 is an SUV with quattro AWD, virtual cockpit and panoramic sunroof."
 },
 {
  "id": 23,
  "brand": "Audi",
  "name": "Q7",
  "body": "SUV",
  "price": "₹87.17–96.15 lakh",
  "min": 87.17,
  "max": 96.15,
  "engine": "3.0L V6 TFSI Turbo Petrol",
  "capacity": "2,995 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "8-speed Tiptronic Automatic",
  "seating": "7",
  "features": [
   "Quattro AWD",
   "panoramic sunroof",
   "virtual cockpit",
   "adaptive air suspension",
   "360-degree camera"
  ],
  "image": "images/car23.jpg",
  "color": "#4b4f55",
  "description": "The Audi Q7 is an SUV with quattro AWD, panoramic sunroof and virtual cockpit."
 },
 {
  "id": 24,
  "brand": "Audi",
  "name": "Q8",
  "body": "SUV",
  "price": "Approx. ₹1.13 crore",
  "min": 113.0,
  "max": 113.0,
  "engine": "3.0L V6 TFSI Turbo Petrol",
  "capacity": "2,995 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "8-speed Automatic",
  "seating": "5",
  "features": [
   "Quattro AWD",
   "Matrix LED headlights",
   "panoramic sunroof",
   "luxury interiors",
   "adaptive air suspension"
  ],
  "image": "images/car24.jpg",
  "color": "#b79b66",
  "description": "The Audi Q8 is an SUV with quattro AWD, matrix LED headlights and panoramic sunroof."
 },
 {
  "id": 25,
  "brand": "Audi",
  "name": "A4",
  "body": "Sedan",
  "price": "₹46.88–55.83 lakh",
  "min": 46.88,
  "max": 55.83,
  "engine": "2.0L TFSI Turbo Petrol",
  "capacity": "1,984 cc",
  "fuel": [
   "Petrol"
  ],
  "transmission": "7-speed S tronic",
  "seating": "5",
  "features": [
   "Virtual cockpit",
   "LED lighting",
   "leather interiors",
   "touchscreen infotainment",
   "Audi Drive Select"
  ],
  "image": "images/car25.jpg",
  "color": "#1c2a4a",
  "description": "The Audi A4 is a sedan with virtual cockpit, LED lighting and leather interiors."
 },
 {
  "id": 26,
  "brand": "Kia",
  "name": "Seltos",
  "body": "SUV",
  "price": "Approx. ₹10.99–19.49 lakh (new range)",
  "min": 10.99,
  "max": 19.49,
  "engine": "1.5L Naturally Aspirated Petrol / 1.5L Turbo Petrol / 1.5L Diesel",
  "capacity": "1,497 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / IVT / Automatic / DCT (engine dependent)",
  "seating": "5",
  "features": [
   "Panoramic sunroof",
   "dual displays",
   "ventilated seats",
   "Bose audio",
   "ADAS",
   "360-degree camera"
  ],
  "image": "images/car26.jpg",
  "color": "#8fb0a0",
  "description": "The Kia Seltos is an SUV with panoramic sunroof, dual displays and ventilated seats."
 },
 {
  "id": 27,
  "brand": "Kia",
  "name": "Sonet",
  "body": "SUV",
  "price": "₹7.45–14.36 lakh",
  "min": 7.45,
  "max": 14.36,
  "engine": "1.2L Petrol / 1.0L Turbo Petrol / 1.5L Diesel",
  "capacity": "1,197 cc / 998 cc / 1,493 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / iMT / DCT / Automatic",
  "seating": "5",
  "features": [
   "Ventilated seats",
   "Bose audio",
   "sunroof",
   "touchscreen",
   "connected car technology"
  ],
  "image": "images/car27.jpg",
  "color": "#8f2b2b",
  "description": "The Kia Sonet is an SUV with ventilated seats, bose audio and sunroof."
 },
 {
  "id": 28,
  "brand": "Kia",
  "name": "Carens Clavis",
  "body": "MPV",
  "price": "₹11.39–21.79 lakh",
  "min": 11.39,
  "max": 21.79,
  "engine": "1.5L Petrol / 1.5L Turbo Petrol / 1.5L Diesel",
  "capacity": "1,497 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / DCT / Automatic",
  "seating": "6 / 7",
  "features": [
   "Panoramic sunroof",
   "dual-screen cockpit",
   "ventilated seats",
   "ADAS (selected variants)",
   "three-row seating"
  ],
  "image": "images/car28.jpg",
  "color": "#f1f1f1",
  "description": "The Kia Carens Clavis is a MPV with panoramic sunroof, dual-screen cockpit and ventilated seats."
 },
 {
  "id": 29,
  "brand": "Kia",
  "name": "Syros",
  "body": "SUV",
  "price": "₹8.42–15.82 lakh",
  "min": 8.42,
  "max": 15.82,
  "engine": "1.0L Turbo Petrol / 1.5L Diesel",
  "capacity": "998 cc / 1,493 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / DCT / Automatic",
  "seating": "5",
  "features": [
   "Sliding and reclining rear seats",
   "panoramic sunroof",
   "dual displays",
   "ventilated seats",
   "ADAS (selected variants)"
  ],
  "image": "images/car29.jpg",
  "color": "#7fb0c8",
  "description": "The Kia Syros is an SUV with sliding and reclining rear seats, panoramic sunroof and dual displays."
 },
 {
  "id": 30,
  "brand": "Kia",
  "name": "Carens",
  "body": "MPV",
  "price": "Approx. ₹11.12–12.98 lakh (listed range; check current availability)",
  "min": 11.12,
  "max": 12.98,
  "engine": "1.5L Petrol / 1.5L Turbo Petrol / 1.5L Diesel",
  "capacity": "Approx. 1,497 cc",
  "fuel": [
   "Petrol",
   "Diesel"
  ],
  "transmission": "Manual / DCT / Automatic",
  "seating": "6 / 7",
  "features": [
   "Three-row seating",
   "roof-mounted rear AC",
   "touchscreen",
   "connected car features",
   "family-oriented cabin"
  ],
  "image": "images/car30.jpg",
  "color": "#1d2438",
  "description": "The Kia Carens is a MPV with three-row seating, roof-mounted rear AC and touchscreen."
 }
];
