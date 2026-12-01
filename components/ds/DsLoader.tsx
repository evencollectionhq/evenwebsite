"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as React from "react";
import * as ReactDOM from "react-dom";
import { DS_BUNDLE_JS } from "@/lib/ds-version";
import { EXPERIENCES, HOTELS, MODELS_BY_SEASON, TRANSFER_TYPES } from "@/lib/catalog";
import type { ModelsBySeason } from "@/lib/ownTransfers";
import type { HotelsBySeason } from "@/lib/ownHotels";
import type { RestaurantsBySeason } from "@/lib/ownRestaurants";
import {
  CardSkeleton,
  CatalogSkeleton,
  DetailSkeleton,
  FormSkeleton,
  HeroSkeleton,
  SectionSkeleton,
} from "@/components/ds/Skeletons";

export { HeroSkeleton, SectionSkeleton } from "@/components/ds/Skeletons";

export type EvenComponents = {
  DsPreviewRouter: React.ComponentType<{ children?: ReactNode }>;
  Navbar: React.ComponentType<Record<string, unknown>>;
  Footer: React.ComponentType<Record<string, unknown>>;
  HeroSection: React.ComponentType<Record<string, unknown>>;
  CategoryPage: React.ComponentType<Record<string, unknown>>;
  PropertyDetail: React.ComponentType<Record<string, unknown>>;
  HotelDetail: React.ComponentType<Record<string, unknown>>;
  ExperienceDetail: React.ComponentType<Record<string, unknown>>;
  TransferDetail: React.ComponentType<Record<string, unknown>>;
  MoveExperience: React.ComponentType<Record<string, unknown>>;
  TestimonialsSection: React.ComponentType<Record<string, unknown>>;
  ContactForm: React.ComponentType<Record<string, unknown>>;
  FilterModal: React.ComponentType<Record<string, unknown>>;
  MobileEnquiryBar: React.ComponentType<Record<string, unknown>>;
  QuickEnquiryProvider: React.ComponentType<{ children?: ReactNode }>;
  PropertyCard: React.ComponentType<Record<string, unknown>>;
  [key: string]: React.ComponentType<Record<string, unknown>> | undefined;
};

declare global {
  interface Window {
    React: typeof React;
    ReactDOM: typeof ReactDOM;
    Even?: EvenComponents;
    /** Site inventory the DS detail pages read instead of their built-in sample data. */
    __EVEN_DATA__?: Record<string, unknown>;
  }
}

type DsContextValue = {
  ready: boolean;
  Even: EvenComponents | null;
};

const DsContext = createContext<DsContextValue>({ ready: false, Even: null });

export function useEven() {
  return useContext(DsContext);
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-ds-bundle]`);
    if (existing) {
      if (window.Even) resolve();
      else existing.addEventListener("load", () => resolve());
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.setAttribute("data-ds-bundle", "");
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function DsLoader({
  children,
  transferModels,
  hotelsBySeason,
  restaurantsBySeason,
}: {
  children: ReactNode;
  /** Prefer Supabase/Cloudinary fleets when provided; else local inventory. */
  transferModels?: ModelsBySeason;
  /** Prefer Supabase/Cloudinary hotels when provided; else local inventory. */
  hotelsBySeason?: HotelsBySeason;
  /** Prefer Supabase/Cloudinary restaurants when provided; else local inventory. */
  restaurantsBySeason?: RestaurantsBySeason;
}) {
  const [ready, setReady] = useState(false);
  const [Even, setEven] = useState<EvenComponents | null>(null);

  const boot = useCallback(async () => {
    window.React = Object.assign({}, React);
    window.ReactDOM = ReactDOM;
    window.__EVEN_DATA__ = {
      hotels: hotelsBySeason ?? HOTELS,
      experiences: restaurantsBySeason
        ? {
            winter: { ...EXPERIENCES.winter, restaurants: restaurantsBySeason.winter },
            summer: { ...EXPERIENCES.summer, restaurants: restaurantsBySeason.summer },
          }
        : EXPERIENCES,
      transferTypes: TRANSFER_TYPES,
      models: transferModels ?? MODELS_BY_SEASON,
    };
    if (!window.Even) {
      await loadScript(DS_BUNDLE_JS);
    }
    if (window.Even) {
      setEven(window.Even);
      setReady(true);
    }
  }, [transferModels, hotelsBySeason, restaurantsBySeason]);

  useEffect(() => {
    boot().catch(console.error);
  }, [boot]);

  const content =
    ready && Even ? <Even.DsPreviewRouter>{children}</Even.DsPreviewRouter> : children;

  return <DsContext.Provider value={{ ready, Even }}>{content}</DsContext.Provider>;
}

/** Shimmer placeholder shown for a DS component while the bundle loads. */
function defaultSkeleton(name: string, props: Record<string, unknown>): ReactNode {
  switch (name) {
    case "HeroSection":
      return <HeroSkeleton height={props.height === "medium" ? "medium" : "full"} />;
    case "CategoryPage":
      return <CatalogSkeleton />;
    case "PropertyDetail":
    case "HotelDetail":
    case "ExperienceDetail":
    case "TransferDetail":
    case "MoveExperience":
      return <DetailSkeleton />;
    case "PropertyCard":
      return <CardSkeleton />;
    case "ContactForm":
    case "EnquiryFormProperty":
      return <FormSkeleton />;
    case "TestimonialsSection":
      return <SectionSkeleton />;
    default:
      return null;
  }
}

export function EvenComponent({
  name,
  fallback,
  ...props
}: {
  name: keyof EvenComponents;
  /** Shown until the DS bundle is ready. Omit for an automatic skeleton; pass null for nothing. */
  fallback?: ReactNode;
} & Record<string, unknown>) {
  const { Even, ready } = useEven();
  const placeholder = fallback === undefined ? defaultSkeleton(String(name), props) : fallback;
  if (!ready || !Even) {
    return placeholder;
  }
  const Comp = Even[name];
  if (!Comp) return placeholder;
  return <Comp {...props} />;
}
