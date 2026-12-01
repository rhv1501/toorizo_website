/**
 * UTM Tracking and Attribution Utility
 * Captures UTM parameters from URL on landing and persists them across navigation.
 */

export interface UTMData {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  utm_creative: string;
  utm_matchtype: string;
  network: string;
  device: string;
  devicemodel: string;
  searchterm: string;
  gclid: string;
  landing_page: string;
  referrer: string;
}

const STORAGE_KEY = "toorizo_utm_attribution";

const TRACKED_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_creative",
  "utm_matchtype",
  "network",
  "device",
  "devicemodel",
  "searchterm",
  "gclid",
] as const;

/**
 * Capture UTM and Google Ads ValueTrack parameters from URL and store them in sessionStorage / localStorage.
 * Follows last-touch attribution if new tracking parameters are present.
 */
export const captureAndStoreUTMs = (): void => {
  if (typeof window === "undefined") return;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const hasNewUTMs = TRACKED_PARAMS.some((key) => Boolean(urlParams.get(key)));

    const existingRaw =
      sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);

    // If new tracking params are in the URL, or if no attribution is stored yet
    if (hasNewUTMs || !existingRaw) {
      const data: UTMData = {
        utm_source: urlParams.get("utm_source") || "",
        utm_medium: urlParams.get("utm_medium") || "",
        utm_campaign: urlParams.get("utm_campaign") || "",
        utm_term: urlParams.get("utm_term") || "",
        utm_content: urlParams.get("utm_content") || "",
        utm_creative: urlParams.get("utm_creative") || "",
        utm_matchtype: urlParams.get("utm_matchtype") || "",
        network: urlParams.get("network") || "",
        device: urlParams.get("device") || "",
        devicemodel: urlParams.get("devicemodel") || "",
        searchterm: urlParams.get("searchterm") || "",
        gclid: urlParams.get("gclid") || "",
        landing_page: window.location.href,
        referrer: document.referrer || "Direct",
      };

      const serialized = JSON.stringify(data);
      sessionStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch (e) {
    console.error("Error capturing UTM data:", e);
  }
};

/**
 * Retrieve stored UTM and attribution data.
 */
export const getStoredUTMs = (): UTMData => {
  const fallback: UTMData = {
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    utm_term: "",
    utm_content: "",
    utm_creative: "",
    utm_matchtype: "",
    network: "",
    device: "",
    devicemodel: "",
    searchterm: "",
    gclid: "",
    landing_page: typeof window !== "undefined" ? window.location.href : "",
    referrer: typeof document !== "undefined" && document.referrer ? document.referrer : "Direct",
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw =
      sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        utm_source: parsed.utm_source || "",
        utm_medium: parsed.utm_medium || "",
        utm_campaign: parsed.utm_campaign || "",
        utm_term: parsed.utm_term || "",
        utm_content: parsed.utm_content || "",
        utm_creative: parsed.utm_creative || "",
        utm_matchtype: parsed.utm_matchtype || "",
        network: parsed.network || "",
        device: parsed.device || "",
        devicemodel: parsed.devicemodel || "",
        searchterm: parsed.searchterm || "",
        gclid: parsed.gclid || "",
        landing_page: parsed.landing_page || window.location.href,
        referrer: parsed.referrer || "Direct",
      };
    }
  } catch (e) {
    console.error("Error reading stored UTM data:", e);
  }

  return fallback;
};

