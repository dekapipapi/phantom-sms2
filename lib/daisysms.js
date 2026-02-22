// ===========================================
// DaisySMS API - SERVER SIDE ONLY
// Your key never reaches the browser
// ===========================================

const API_BASE = "https://daisysms.com/stubs/handler_api.php";
const API_KEY = process.env.DAISYSMS_API_KEY;

async function call(params) {
  const url = new URL(API_BASE);
  url.searchParams.set("api_key", API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  });

  const res = await fetch(url.toString(), { cache: "no-store" });
  const text = (await res.text()).trim();
  return {
    text,
    xPrice: res.headers.get("X-Price"),
    xText: res.headers.get("X-Text"),
  };
}

// GET BALANCE
export async function getBalance() {
  const r = await call({ action: "getBalance" });
  if (r.text.startsWith("ACCESS_BALANCE:")) {
    return { ok: true, balance: parseFloat(r.text.split(":")[1]) };
  }
  return { ok: false, error: r.text };
}

// RENT A NUMBER
// serviceCode = shortcode from DaisySMS services page (e.g. "tg", "wa", "ds")
// maxPrice = optional dollar amount cap
export async function rentNumber(serviceCode, maxPrice) {
  const params = { action: "getNumber", service: serviceCode };
  if (maxPrice) params.max_price = maxPrice;

  const r = await call(params);

  if (r.text.startsWith("ACCESS_NUMBER:")) {
    const [, rentalId, phone] = r.text.split(":");
    return { ok: true, rentalId, phone, price: r.xPrice };
  }

  const errors = {
    MAX_PRICE_EXCEEDED: "Price exceeded max budget",
    NO_NUMBERS: "No numbers available right now — try again in a moment",
    TOO_MANY_ACTIVE_RENTALS: "Too many active rentals on our end — try again shortly",
    NO_MONEY: "Platform balance low — contact support",
    BAD_KEY: "API configuration error",
  };

  return { ok: false, error: errors[r.text] || `DaisySMS: ${r.text}` };
}

// CHECK SMS STATUS
// rentalId = the DaisySMS rental ID (from rentNumber response)
// Returns: { status: "waiting" | "received" | "cancelled", code?, fullText? }
export async function getStatus(rentalId) {
  const r = await call({ action: "getStatus", id: rentalId, text: "1" });

  if (r.text.startsWith("STATUS_OK:")) {
    return { status: "received", code: r.text.split(":")[1], fullText: r.xText || null };
  }
  if (r.text === "STATUS_WAIT_CODE") return { status: "waiting" };
  if (r.text === "STATUS_CANCEL") return { status: "cancelled" };
  if (r.text === "NO_ACTIVATION") return { status: "expired" };

  return { status: "error", raw: r.text };
}

// CANCEL RENTAL (refunds on DaisySMS side)
export async function cancelRental(rentalId) {
  const r = await call({ action: "setStatus", id: rentalId, status: "8" });
  return {
    ok: r.text === "ACCESS_CANCEL",
    raw: r.text,
  };
}

// MARK RENTAL AS DONE
export async function markDone(rentalId) {
  const r = await call({ action: "setStatus", id: rentalId, status: "6" });
  return { ok: r.text === "ACCESS_ACTIVATION", raw: r.text };
}

// GET SERVICES WITH PRICES
// Returns object: serviceCode => country(187=USA) => { cost, count, multiSms }
export async function getPrices() {
  const r = await call({ action: "getPricesVerification" });
  try {
    return JSON.parse(r.text);
  } catch {
    return {};
  }
}
