import { Router, type IRouter } from "express";
import { SendWhatsAppBody } from "@workspace/api-zod";

const router: IRouter = Router();

const IKONTEL_API_URL = "https://ha1.msg2all.com:8443/SALES_WHATSAPP/template_share_3.jsp";
const IKONTEL_VALIDATION_TOKEN = "A@12345";
const IKONTEL_FROM_NUMBER = "8123332909";
const IKONTEL_TIMEOUT_SECONDS = 10;
const PAY_URL = "aaamBZGoB";

const WHATSAPP_IMAGE_URL_DEFAULT = "https://connect.123ivr.in/whatsapp_upload/img/tcl_pdm_english.jpeg";
const WHATSAPP_IMAGE_URL_HINDI = "https://connect.123ivr.in/whatsapp_upload/img/tcl_pdm_hindi.jpeg";

const IMAGE_URLS: Record<string, string> = {
  english: WHATSAPP_IMAGE_URL_DEFAULT,
  hindi: WHATSAPP_IMAGE_URL_HINDI,
  telugu: WHATSAPP_IMAGE_URL_DEFAULT,
  gujarati: WHATSAPP_IMAGE_URL_DEFAULT,
  tamil: WHATSAPP_IMAGE_URL_DEFAULT,
  kannada: WHATSAPP_IMAGE_URL_DEFAULT,
};

const LANGUAGE_CODES: Record<string, string> = {
  english: "en",
  hindi: "hi",
  telugu: "te",
  gujarati: "gu",
  tamil: "ta",
  kannada: "kn",
};

const PTP_TEMPLATES: Record<string, string> = {
  english: "any_other_ptp",
  hindi: "any_other_ptp_hindi_001",
  telugu: "any_other_ptp_telugu1",
  gujarati: "any_other_ptp_gujarati1",
  tamil: "any_other_ptp_tamil_01",
  kannada: "any_other_ptp_kannada_01",
};

const RTP_TEMPLATES: Record<string, string> = {
  english: "refusal_to_pay",
  hindi: "refusal_to_pay_hindi",
  telugu: "refusal_to_pay_telugu1",
  gujarati: "refusal_to_pay_gujarati1",
  tamil: "refusal_to_pay_tamil_01",
  kannada: "refusal_to_pay_kannada_01",
};

type FieldKey = "name" | "account_no" | "amount" | "ptp_date" | "due_day" | "due_date";

const PTP_VARIABLE_ORDERS: Record<string, FieldKey[]> = {
  english: ["name", "amount", "account_no", "ptp_date", "ptp_date", "due_day", "due_date"],
  hindi: ["name", "account_no", "amount", "ptp_date", "ptp_date", "due_day"],
  telugu: ["name", "account_no", "ptp_date", "amount", "ptp_date", "due_day", "due_date"],
  gujarati: ["name", "amount", "account_no", "ptp_date", "ptp_date", "due_day", "due_date"],
  tamil: ["name", "amount", "account_no", "ptp_date", "ptp_date", "due_day", "due_date"],
  kannada: ["name", "amount", "account_no", "ptp_date", "ptp_date", "due_day", "due_date"],
};

const RTP_VARIABLE_ORDERS: Record<string, FieldKey[]> = {
  english: ["name", "amount", "account_no", "due_day", "due_date"],
  hindi: ["name", "amount", "account_no", "due_day", "due_date"],
  telugu: ["name", "account_no", "amount", "due_day", "due_date"],
  gujarati: ["name", "account_no", "amount", "due_day", "due_date"],
  tamil: ["name", "account_no", "amount", "due_day", "due_date"],
  kannada: ["name", "amount", "account_no", "due_day", "due_date"],
};

router.post("/send", async (req, res) => {
  const parseResult = SendWhatsAppBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.message });
    return;
  }

  const { template, language, to, name, account_no, amount, ptp_date, due_day, due_date } = parseResult.data;

  const fieldValues: Record<FieldKey, string> = {
    name: name ?? "",
    account_no: account_no ?? "",
    amount: amount ?? "",
    ptp_date: ptp_date ?? "",
    due_day: due_day ?? "",
    due_date: due_date ?? "",
  };

  let templateName: string;
  let variableOrder: FieldKey[];

  if (template === "PTP") {
    templateName = PTP_TEMPLATES[language] ?? PTP_TEMPLATES["english"];
    variableOrder = PTP_VARIABLE_ORDERS[language] ?? PTP_VARIABLE_ORDERS["english"];
  } else {
    templateName = RTP_TEMPLATES[language] ?? RTP_TEMPLATES["english"];
    variableOrder = RTP_VARIABLE_ORDERS[language] ?? RTP_VARIABLE_ORDERS["english"];
  }

  const variables = variableOrder.map((key) => ({
    text: fieldValues[key],
    type: "text",
  }));

  const payload = {
    language_code: LANGUAGE_CODES[language] ?? "en",
    template_name: templateName,
    variables,
    validation_token: IKONTEL_VALIDATION_TOKEN,
    image_file: IMAGE_URLS[language] ?? WHATSAPP_IMAGE_URL_DEFAULT,
    pay_url: PAY_URL,
    from: IKONTEL_FROM_NUMBER,
    to,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), IKONTEL_TIMEOUT_SECONDS * 1000);

    const response = await fetch(IKONTEL_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const raw = await response.json().catch(() => ({}));

    if (!response.ok) {
      res.status(502).json({ error: `Upstream API returned ${response.status}`, raw });
      return;
    }

    res.json({
      status: (raw as any).status ?? "success",
      message_id: (raw as any).message_id,
      raw,
    });
  } catch (err: any) {
    if (err?.name === "AbortError") {
      res.status(502).json({ error: "Request to WhatsApp API timed out" });
    } else {
      req.log.error({ err }, "WhatsApp API call failed");
      res.status(502).json({ error: err?.message ?? "Unknown error contacting WhatsApp API" });
    }
  }
});

export default router;
