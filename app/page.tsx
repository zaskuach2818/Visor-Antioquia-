import { VisorGobernacion } from "@/components/visor-gobernacion";
import Link from "next/link";

export default function Home() {
  return (
    <div>
      {/* Barra superior con enlace a version HTML pura */}
      <VisorGobernacion />
    </div>
  );
}
