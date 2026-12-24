import { api } from "@/lib/api";
import type {
  CreateSupportTicketPayload,
  SupportTicketConfirmation,
  SupportTicketResponse,
} from "@/features/contact/types/contact.types";

const CONTACT_ENDPOINTS = {
  SUBMIT_TICKET: "/contact",
} as const;

export const contactService = {
  async submitTicket(
    payload: CreateSupportTicketPayload
  ): Promise<SupportTicketConfirmation> {
    const { idempotencyKey, ...body } = payload;

    const response = await api.post<SupportTicketResponse>(
      CONTACT_ENDPOINTS.SUBMIT_TICKET,
      body,
      idempotencyKey
        ? {
            headers: {
              "Idempotency-Key": idempotencyKey,
            },
          }
        : undefined
    );

    if (!response?.data?.ticketId) {
      throw new Error("Invalid support ticket confirmation received.");
    }

    return response.data;
  },
};
