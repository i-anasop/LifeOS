import type { NextRequest } from "next/server";

export interface RequestGeo {
  country: string | null;
  city: string | null;
  region: string | null;
}

function clean(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "ZZ" || trimmed.toLowerCase() === "unknown") {
    return null;
  }
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

/**
 * Country and city from the platform's edge headers (Vercel).
 * Nothing here asks the browser for location permission.
 */
export function readRequestGeo(request: NextRequest): RequestGeo {
  return {
    country: clean(request.headers.get("x-vercel-ip-country")),
    city: clean(request.headers.get("x-vercel-ip-city")),
    region: clean(request.headers.get("x-vercel-ip-country-region")),
  };
}

export function countryLabel(code: string | null | undefined): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function placeLabel(
  city: string | null | undefined,
  country: string | null | undefined,
): string {
  const countryName = countryLabel(country);
  if (city && countryName) return `${city}, ${countryName}`;
  if (city) return city;
  if (countryName) return countryName;
  return "Not seen yet";
}
