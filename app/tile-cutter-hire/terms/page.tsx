import type { Metadata } from "next";
import LegalPage from "../../components/marketing/LegalPage";
import { HIRE_TERMS_UPDATED, TILE_CUTTER_HIRE_TERMS } from "../../../lib/legal-hire";

export const metadata: Metadata = {
  title: "Tile Cutter Hire Terms",
  description: "The terms that apply when you hire a tile cutter from OnWood Tiles in Baringa: hire days, payment at pickup, late returns, care, damage and your Australian Consumer Law rights.",
  alternates: { canonical: "https://onwoodtiles.com.au/tile-cutter-hire/terms" },
};

export default function TileCutterHireTermsPage() {
  return <LegalPage doc={TILE_CUTTER_HIRE_TERMS} updated={HIRE_TERMS_UPDATED} />;
}
