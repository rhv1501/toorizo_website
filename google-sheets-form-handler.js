/**
 * Toorizo Website Form Handler
 * This script processes form submissions from the Toorizo website and adds them to Google Sheets.
 * It handles three types of forms: contact, chat, and journey planning.
 */

// These are the spreadsheet ID and sheet names where data will be stored
const SPREADSHEET_ID = "1e1NrGn1HIAaWPhm-hOsezI5aFQ3bAtmfIJr-jVNbtUI"; // Replace with your actual spreadsheet ID
const SHEETS = {
  contact: "Contact Form",
  chat: "Chat Messages",
  journey: "Journey Planning",
  whatsapp: "WhatsApp",
};

/**
 * Process POST requests from the website forms
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000); // Wait 10 seconds for lock

  try {
    // Parse the form data
    const data = e.parameter;
    const type = data.type;
    const timestamp = data.timestamp || new Date().toISOString();

    // Handle different form types
    if (type === "contact") {
      processContactForm(data, timestamp);
    } else if (type === "chat") {
      processChatMessage(data, timestamp);
    } else if (type === "journey") {
      processJourneyForm(data, timestamp);
    } else if (type === "whatsapp") {
      processWhatsAppClick(data, timestamp);
    } else {
      // If type is not recognized
      return ContentService.createTextOutput(
        JSON.stringify({
          result: "error",
          message: "Unknown form type",
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        result: "success",
        message: "Form data processed successfully",
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({
        result: "error",
        message: error.toString(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Process contact form submissions
 */
function processContactForm(data, timestamp) {
  const sheet = getOrCreateSheet(SHEETS.contact);

  // Set up or update headers if missing
  setupContactFormHeaders(sheet);

  // Map values by header name so custom client columns (e.g., STATUS, LOCATION, NOTES) stay untouched
  const fieldMap = Object.assign(
    {
      Timestamp: timestamp,
      Date: timestamp,
      Name: data.name || "",
      Email: data.email || "",
      Phone: data.phone || "",
      "Number of People": data.people || "",
      Message: data.message || "",
    },
    getUTMFieldMap(data)
  );

  appendRowByHeaders(sheet, fieldMap);
}

/**
 * Process chat message submissions
 */
function processChatMessage(data, timestamp) {
  const sheet = getOrCreateSheet(SHEETS.chat);

  // Set up or update headers if missing
  setupChatMessageHeaders(sheet);

  const fieldMap = Object.assign(
    {
      Timestamp: timestamp,
      Date: timestamp,
      Name: data.name || "",
      Email: data.email || "",
      Message: data.message || "",
    },
    getUTMFieldMap(data)
  );

  appendRowByHeaders(sheet, fieldMap);
}

/**
 * Process journey planning form submissions
 */
function processJourneyForm(data, timestamp) {
  const sheet = getOrCreateSheet(SHEETS.journey);

  // Set up or update headers if missing
  setupJourneyFormHeaders(sheet);

  const fieldMap = Object.assign(
    {
      Timestamp: timestamp,
      Date: timestamp,
      Name: data.name || "",
      Email: data.email || "",
      Phone: data.phone || "",
      Destination: data.destination || "",
      "Start Date": data.startDate || "",
      "End Date": data.endDate || "",
      "Number of Travelers": data.travelers || "",
      "Budget/Additional Info": data.budget || "",
      "Preferences/Must-Sees": data.preferences || "",
    },
    getUTMFieldMap(data)
  );

  appendRowByHeaders(sheet, fieldMap);
}

/**
 * Process WhatsApp button click tracking
 */
function processWhatsAppClick(data, timestamp) {
  const sheet = getOrCreateSheet(SHEETS.whatsapp);

  // Set up or update headers if missing
  setupWhatsAppHeaders(sheet);

  const fieldMap = Object.assign(
    {
      Timestamp: timestamp,
      Date: timestamp,
      "Button Location": data.button_location || "",
      "Page Path": data.page_path || "",
    },
    getUTMFieldMap(data)
  );

  appendRowByHeaders(sheet, fieldMap);
}

/**
 * Build a UTM field map from request parameters
 */
function getUTMFieldMap(data) {
  return {
    "UTM Source": data.utm_source || "",
    "UTM Medium": data.utm_medium || "",
    "UTM Campaign": data.utm_campaign || "",
    "UTM Term": data.utm_term || "",
    "UTM Content": data.utm_content || "",
    "UTM Creative": data.utm_creative || "",
    "UTM Match Type": data.utm_matchtype || "",
    Network: data.network || "",
    Device: data.device || "",
    "Device Model": data.devicemodel || "",
    "Search Term": data.searchterm || "",
    GCLID: data.gclid || "",
    "Landing Page": data.landing_page || "",
    Referrer: data.referrer || "",
  };
}

/**
 * Append a row by matching field names to Row 1 header names.
 * Leaves any custom/manual columns untouched.
 */
function appendRowByHeaders(sheet, fieldMap) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return;

  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const row = headers.map(function (header) {
    const key = String(header).trim();
    return Object.prototype.hasOwnProperty.call(fieldMap, key) ? fieldMap[key] : "";
  });

  sheet.appendRow(row);
}

/**
 * Common UTM & Attribution headers
 */
const UTM_HEADERS = [
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "UTM Term",
  "UTM Content",
  "UTM Creative",
  "UTM Match Type",
  "Network",
  "Device",
  "Device Model",
  "Search Term",
  "GCLID",
  "Landing Page",
  "Referrer",
];

/**
 * Ensure headers exist in row 1.
 * For empty sheets, creates all default headers.
 * For existing sheets, only appends missing UTM headers so removed/renamed columns aren't re-added.
 */
function ensureHeaders(sheet, defaultHeaders) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(defaultHeaders);
    formatHeaderRow(sheet);
    return;
  }

  const lastCol = sheet.getLastColumn();
  if (lastCol > 0) {
    const existingHeaders = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(function (h) {
        return String(h).trim();
      });

    const missingUTMHeaders = UTM_HEADERS.filter(
      (header) => !existingHeaders.includes(header)
    );

    if (missingUTMHeaders.length > 0) {
      for (let i = 0; i < missingUTMHeaders.length; i++) {
        sheet.getRange(1, lastCol + 1 + i).setValue(missingUTMHeaders[i]);
      }
      formatHeaderRow(sheet);
    }
  }
}

/**
 * Get or create a sheet with the given name
 */
function getOrCreateSheet(sheetName) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(sheetName);

  // Create the sheet if it doesn't exist
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  return sheet;
}

/**
 * Set up headers for the contact form sheet
 */
function setupContactFormHeaders(sheet) {
  const headers = [
    "Timestamp",
    "Name",
    "Email",
    "Phone",
    "Number of People",
    "Message",
    ...UTM_HEADERS,
  ];
  ensureHeaders(sheet, headers);
}

/**
 * Set up headers for the chat message sheet
 */
function setupChatMessageHeaders(sheet) {
  const headers = [
    "Timestamp",
    "Name",
    "Email",
    "Message",
    ...UTM_HEADERS,
  ];
  ensureHeaders(sheet, headers);
}

/**
 * Set up headers for the journey planning sheet
 */
function setupJourneyFormHeaders(sheet) {
  const headers = [
    "Timestamp",
    "Name",
    "Email",
    "Phone",
    "Destination",
    "Start Date",
    "End Date",
    "Number of Travelers",
    "Budget/Additional Info",
    "Preferences/Must-Sees",
    ...UTM_HEADERS,
  ];
  ensureHeaders(sheet, headers);
}

/**
 * Set up headers for the WhatsApp clicks sheet
 */
function setupWhatsAppHeaders(sheet) {
  const headers = [
    "Timestamp",
    "Button Location",
    "Page Path",
    ...UTM_HEADERS,
  ];
  ensureHeaders(sheet, headers);
}

/**
 * Format the header row with bold text and background color
 */
function formatHeaderRow(sheet) {
  const headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
  headerRange.setFontWeight("bold");
  headerRange.setBackground("#D4B78F"); // Toorizo gold color
  headerRange.setFontColor("#1A1F2C"); // Toorizo dark color
}

/**
 * Allow the web app to be accessed by anyone, even anonymous users
 */
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      result: "error",
      message: "GET requests are not supported. Please use POST.",
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
