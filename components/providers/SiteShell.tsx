"use client";

import { DsLoader, EvenComponent } from "@/components/ds/DsLoader";
import { NavigationBridge } from "@/components/providers/NavigationBridge";
import { ShellChrome } from "@/components/providers/ShellChrome";
import { WhatsAppButton } from "@/components/providers/WhatsAppButton";
import { VillasComingSoon } from "@/components/providers/VillasComingSoon";
import type { ModelsBySeason } from "@/lib/ownTransfers";
import type { HotelsBySeason } from "@/lib/ownHotels";
import type { RestaurantsBySeason } from "@/lib/ownRestaurants";

export function SiteShell({
  children,
  transferModels,
  hotelsBySeason,
  restaurantsBySeason,
}: {
  children: React.ReactNode;
  transferModels?: ModelsBySeason;
  hotelsBySeason?: HotelsBySeason;
  restaurantsBySeason?: RestaurantsBySeason;
}) {
  return (
    <DsLoader
      transferModels={transferModels}
      hotelsBySeason={hotelsBySeason}
      restaurantsBySeason={restaurantsBySeason}
    >
      <ShellChrome>
        <NavigationBridge />
        <EvenComponent name="Navbar" fallback={null} />
        <main className="flex-1">{children}</main>
        <div className="even-bar-clearance" aria-hidden />
        <EvenComponent name="Footer" fallback={null} />
      </ShellChrome>
      <WhatsAppButton />
      <VillasComingSoon />
    </DsLoader>
  );
}
