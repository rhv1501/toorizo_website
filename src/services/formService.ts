export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  people: number;
  message: string;
}

export interface ChatMessageData {
  message: string;
  email?: string;
  name?: string;
}

export interface JourneyFormData {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: string;
  preferences: string;
  name: string;
  email: string;
  phone: string;
}

// Google Sheets API endpoint for your published sheet
// You will need to deploy a Google Apps Script Web App as a middleware
const GOOGLE_SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbxpJ12KwunSxvI0cvp647nbQTqNKxSM0TotgKVFCz5p2qm8n3Pc1NwKUxLrvF1ttdF_/exec';

import { formatTimestampForSheet } from "@/lib/utils";
import { getStoredUTMs } from "@/utils/utm";

/**
 * Helper to append all UTM parameters and attribution data to FormData
 */
const attachUTMData = (formData: FormData): void => {
  const utms = getStoredUTMs();
  formData.append('utm_source', utms.utm_source);
  formData.append('utm_medium', utms.utm_medium);
  formData.append('utm_campaign', utms.utm_campaign);
  formData.append('utm_term', utms.utm_term);
  formData.append('utm_content', utms.utm_content);
  formData.append('utm_creative', utms.utm_creative);
  formData.append('utm_matchtype', utms.utm_matchtype);
  formData.append('network', utms.network);
  formData.append('device', utms.device);
  formData.append('devicemodel', utms.devicemodel);
  formData.append('searchterm', utms.searchterm);
  formData.append('gclid', utms.gclid);
  formData.append('landing_page', utms.landing_page);
  formData.append('referrer', utms.referrer);
};

/**
 * Submit contact form data to Google Sheets
 * @param data Contact form data
 * @returns Promise with success status and response
 */
export const submitContactForm = async (data: ContactFormData) => {
  try {
    const formData = new FormData();
    formData.append('type', 'contact');
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('phone', data.phone);
    formData.append('people', data.people.toString());
    formData.append('message', data.message);
    formData.append('timestamp', formatTimestampForSheet(new Date()));
    attachUTMData(formData);

    const response = await fetch(GOOGLE_SHEET_API_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    return { success: true };
  } catch (error) {
    console.error("Error submitting contact form:", error);
    throw error;
  }
};

/**
 * Submit chat message data to Google Sheets
 * @param data Chat message data
 * @returns Promise with success status and response
 */
export const submitChatMessage = async (data: ChatMessageData) => {
  try {
    const formData = new FormData();
    formData.append('type', 'chat');
    formData.append('name', data.name || '');
    formData.append('email', data.email || '');
    formData.append('message', data.message);
    formData.append('timestamp', formatTimestampForSheet(new Date()));
    attachUTMData(formData);

    const response = await fetch(GOOGLE_SHEET_API_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    return { success: true };
  } catch (error) {
    console.error("Error submitting chat message:", error);
    throw error;
  }
};

/**
 * Submit journey planning form data to Google Sheets
 * @param data Journey planning form data
 * @returns Promise with success status and response
 */
export const submitJourneyForm = async (data: JourneyFormData) => {
  try {
    const formData = new FormData();
    formData.append('type', 'journey');
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('phone', data.phone);
    formData.append('destination', data.destination);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    formData.append('travelers', data.travelers.toString());
    formData.append('budget', data.budget);
    formData.append('preferences', data.preferences);
    formData.append('timestamp', formatTimestampForSheet(new Date()));
    attachUTMData(formData);

    const response = await fetch(GOOGLE_SHEET_API_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    return { success: true };
  } catch (error) {
    console.error("Error submitting journey form:", error);
    throw error;
  }
};

/**
 * Track WhatsApp button click in the background without blocking navigation or UI/UX
 * @param buttonLocation Where on the site the WhatsApp button was clicked
 */
export const trackWhatsAppClick = (buttonLocation: string = "Floating Button"): void => {
  try {
    const formData = new FormData();
    formData.append('type', 'whatsapp');
    formData.append('button_location', buttonLocation);
    formData.append('page_path', typeof window !== 'undefined' ? window.location.pathname : '');
    formData.append('timestamp', formatTimestampForSheet(new Date()));
    attachUTMData(formData);

    // Fire-and-forget with keepalive so WhatsApp opens immediately with 0ms delay
    fetch(GOOGLE_SHEET_API_URL, {
      method: 'POST',
      body: formData,
      keepalive: true,
      mode: 'no-cors',
    }).catch(() => {
      // Silently ignore network errors so user navigation is never disrupted
    });
  } catch {
    // Never block user journey
  }
};
