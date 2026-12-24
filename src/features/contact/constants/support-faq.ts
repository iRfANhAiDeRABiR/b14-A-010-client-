export interface SupportFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SUPPORT_FAQS: readonly SupportFaqItem[] = [
  {
    id: "report-appointment-problem",
    question: "How do I report a problem with an appointment?",
    answer:
      "Open the contact form above, choose Appointment Booking as the subject, and describe the issue. Include your appointment reference if you have one, without sharing unnecessary personal medical details.",
  },
  {
    id: "payment-not-confirmed",
    question: "What should I do if a payment is not confirmed?",
    answer:
      "Review your Payment History and appointment status in your patient dashboard first. If the payment remains unconfirmed, submit a support ticket under Payment and Billing with your transaction reference.",
  },
  {
    id: "cancel-pending-appointment",
    question: "Can I cancel a pending appointment?",
    answer:
      "Eligible pending appointments can be cancelled directly from the patient dashboard. Available cancellation actions depend on the appointment's current confirmation status and schedule window.",
  },
  {
    id: "update-profile-information",
    question: "How can I update my profile information?",
    answer:
      "Sign in to your CareSync account and open Profile Settings from the account menu to review and update your name, profile photo, and contact details.",
  },
  {
    id: "doctor-verification-process",
    question: "How can a doctor apply for verification?",
    answer:
      "Register with a Doctor / Provider account, complete your professional profile, and submit your credentials for administrator review. Consultation slots can be published once verification is approved.",
  },
  {
    id: "download-payment-receipt",
    question: "How can I download my payment receipt?",
    answer:
      "Sign in to your patient dashboard, open Payment History, and select the downloadable receipt action next to any verified paid consultation transaction.",
  },
  {
    id: "contact-form-medical-emergency",
    question: "Can I use the contact form for a medical emergency?",
    answer:
      "No. This contact form is only for CareSync platform support requests and is not monitored for urgent medical care. For any life-threatening emergency in Bangladesh, dial 999 immediately or go to the nearest emergency hospital.",
  },
  {
    id: "after-submitting-support-request",
    question: "What should I do after submitting a support request?",
    answer:
      "Copy and keep the support ticket reference displayed after submission so you can identify your request easily in any follow-up communication with CareSync support.",
  },
] as const;
