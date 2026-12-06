import type { ScanType } from "../types/scamguard";

export interface DemoScenario {
  id: string;
  title: string;
  badge: string;
  scanType: ScanType;
  category: string;
  content: string;
  description: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "kyc-bank",
    title: "Fake Bank KYC Update",
    badge: "SMS / Phishing",
    scanType: "text",
    category: "sms",
    description: "Fictional demonstration of an urgent bank account suspension lure.",
    content:
      "URGENT: Dear SBI customer, your YONO account will be blocked within 24 hours because your PAN KYC is expired. Update immediately at http://sbi-kyc-verify-now.xyz/update or share your OTP with our support desk.",
  },
  {
    id: "wfh-job",
    title: "Fake Work-From-Home Job Offer",
    badge: "WhatsApp / Job Scam",
    scanType: "text",
    category: "whatsapp",
    description: "Fictional demonstration of an unrealistic daily-wage recruitment trap.",
    content:
      "Congratulations! You are selected for a part-time work-from-home opportunity earning ₹5,000 daily by rating products. Limited seats only! Pay a ₹499 registration fee and message me on WhatsApp or join our Telegram channel to start.",
  },
  {
    id: "upi-collect",
    title: "UPI Collect-Request Scam",
    badge: "Payment Fraud",
    scanType: "text",
    category: "upi",
    description: "Fictional demonstration of a trick to make victims enter their UPI PIN.",
    content:
      "Hi, I am sending your ₹15,000 OLX advance payment now. I have sent a UPI collect request on PhonePe—just approve the request and enter your UPI PIN to receive the money immediately.",
  },
  {
    id: "courier-parcel",
    title: "Fake Courier Delivery Message",
    badge: "Delivery / Customs",
    scanType: "text",
    category: "sms",
    description: "Fictional demonstration of a fake parcel fee and suspicious link.",
    content:
      "India Post Notice: Your parcel could not be delivered due to an incomplete address. Pay a ₹45 redelivery fee within 12 hours at https://bit.ly/indiapost-redeliver-demo or your package will be returned.",
  },
  {
    id: "investment-crypto",
    title: "Fake Investment Opportunity",
    badge: "Investment Fraud",
    scanType: "text",
    category: "whatsapp",
    description: "Fictional demonstration of guaranteed high-return trading manipulation.",
    content:
      "Exclusive VIP Trading Group: Guaranteed 300% profit in 7 days! Double your money safely with our institutional signals. Do not share this with anyone—join our Telegram group and download the trading APK today.",
  },
];

export const EXAMPLE_PROMPTS = [
  "Your bank account will be blocked. Complete KYC immediately.",
  "Congratulations! You won a ₹50,000 reward.",
  "Earn ₹5,000 daily through a work-from-home opportunity.",
];
