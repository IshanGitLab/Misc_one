const fs = require("fs");
const path = require("path");

const svgPath = path.join(__dirname, "../public/floorplans/NY42/floor1.svg");
const outputPath = path.join(__dirname, "../public/data/NY42/floor1-locksjson");

const svgText = fs.readFileSync(svgPath, "utf8");

const labels = [...svgText.matchAll(/>([A-Z]?\d{3,4})</g)]
  .map((match) => match[1])
  .filter((value, index, array) => array.indexOf(value) === index)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

const lockData = labels.map((unitNumber, index) => ({
  unitNumber,
  lockSerialNumber: `PL${String(index + 1).padStart(6, "0")}`,
  status: "Installed",
  firmware: "1.0.0",
  
}));

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(lockData, null, 2));

console.log(`Created ${outputPath}`);
console.log(`Total units found: ${lockData.length}`);