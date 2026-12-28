import { SiteShell } from "@/components/providers/SiteShell";
import { getTransferModels } from "@/lib/ownTransfers";
import { getHotelsBySeason } from "@/lib/ownHotels";
import { getRestaurantsBySeason } from "@/lib/ownRestaurants";

/** Every EVEN page: navbar, footer, WhatsApp and the catalogue data the design bundle reads. */
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [transferModels, hotelsBySeason, restaurantsBySeason] = await Promise.all([
    getTransferModels(),
    getHotelsBySeason(),
    getRestaurantsBySeason(),
  ]);

  return (
    <SiteShell transferModels={transferModels} hotelsBySeason={hotelsBySeason} restaurantsBySeason={restaurantsBySeason}>
      {children}
    </SiteShell>
  );
}
