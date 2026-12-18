/**
 * Loads the demo station (walkways, foot-over-bridges, facilities, BLE beacons, kiosks) into the
 * database as the MAP2D map, so the kiosk, admin panel and phone app have a complete map to use.
 *   npm run seed:demo-map
 */
import { PrismaClient } from "@prisma/client";
import { loadDemoMap } from "../../src/api/v1/service/app/NavService/NavService";

const prisma = new PrismaClient();

async function main() {
  const fc = loadDemoMap();
  await prisma.map.upsert({
    where: { map_type: "MAP2D" },
    update: { map_full_json: fc as any, map_full_kisok_json: undefined },
    create: { map_type: "MAP2D", map_full_json: fc as any },
  });
  console.log(`MAP2D set to the demo station (${fc.features.length} features).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
