import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { ConsultationNotesEditor } from "@/features/consultation-notes/components/consultation-notes-editor";
import { DocumentList } from "@/features/consultation-notes/components/document-list";
import { DocumentUploader } from "@/features/consultation-notes/components/document-uploader";
import { consultationNotesService } from "@/features/consultation-notes/services/consultation-notes.service";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { PrescriptionEditor } from "@/features/prescriptions/components/prescription-editor";
import { prescriptionService } from "@/features/prescriptions/services/prescription.service";
import type { PrescriptionRecord } from "@/features/prescriptions/types/prescription.types";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/prescriptions/services/prescription.service", () => ({
  prescriptionService: {
    getPrescription: vi.fn(),
    saveDraft: vi.fn(),
    issuePrescription: vi.fn(),
    downloadPrescriptionPdf: vi.fn(),
    getConsultationNotes: vi.fn(),
    downloadConsultationNote: vi.fn(),
  },
  triggerAuthenticatedBlobDownload: vi.fn(),
}));

vi.mock(
  "@/features/consultation-notes/services/consultation-notes.service",
  () => ({
    consultationNotesService: {
      getDocuments: vi.fn(),
      saveNotes: vi.fn(),
      uploadAttachment: vi.fn(),
      deleteAttachment: vi.fn(),
    },
  })
);

const OPERATOR_USER: AuthUser = {
  id: "doc-op-1",
  name: "Dr. Ayesha Rahman",
  email: "doctor@caresync.test",
  role: "operator",
  profileImage: null,
  accountStatus: "active",
};

const CONSULTATION_FIXTURE: OperatorConsultationDetail = {
  id: "apt-rx-1",
  appointmentReference: "CS-RX-7001",
  doctor: {
    id: "doc-op-1",
    name: "Dr. Ayesha Rahman",
    professionalTitle: "Senior Consultant Cardiologist",
    qualifications: ["MBBS", "FCPS"],
    registrationNumber: "BMDC-SYN-7001",
    departmentName: "Cardiology",
    clinicName: "Square Hospitals Ltd.",
  },
  patient: {
    id: "pat-7001",
    name: "Mahmudul Hasan",
    patientReference: "PT-7001",
  },
  consultationMode: "Online",
  consultationFee: 1500,
  currency: "BDT",
  startAt: "2026-12-28T11:00:00+06:00",
  endAt: "2026-12-28T11:30:00+06:00",
  appointmentStatus: "Confirmed",
  paymentStatus: "Paid",
  consultationProgress: "In-Progress",
  attendance: "Present",
};

function renderWithProviders(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("Digital Prescription Editor & Draft/Issue Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
  });

  it("Journey 04: adds/removes medications, saves draft, shows DRAFT preview, confirms and issues prescription", async () => {
    const user = userEvent.setup();

    vi.mocked(prescriptionService.getPrescription).mockResolvedValueOnce(
      null as never
    );

    const draftRecord: PrescriptionRecord = {
      id: "rx-draft-1",
      appointmentId: "apt-rx-1",
      appointmentReference: "CS-RX-7001",
      status: "draft",
      issuedAt: "2026-12-28T11:10:00Z",
      updatedAt: "2026-12-28T11:10:00Z",
      doctor: CONSULTATION_FIXTURE.doctor,
      patient: CONSULTATION_FIXTURE.patient,
      clinicalAssessment: "Synthetic clinical assessment note",
      medications: [
        {
          name: "Synthetic Supplement A",
          strength: "10mg",
          dose: "1 tab",
          frequency: "Daily",
          duration: "7 days",
          route: "Oral",
          instructions: "After breakfast",
        },
      ],
      additionalInstructions: "Synthetic hydration guidance",
      followUpDate: "2027-01-12",
      followUpInstructions: "Follow up after 2 weeks",
      downloadAvailable: false,
    };

    const issuedRecord: PrescriptionRecord = {
      ...draftRecord,
      id: "rx-issued-1",
      prescriptionReference: "RX-CS-7001",
      status: "issued",
      downloadAvailable: true,
    };

    vi.mocked(prescriptionService.saveDraft).mockResolvedValueOnce(draftRecord);
    vi.mocked(prescriptionService.issuePrescription).mockResolvedValueOnce(
      issuedRecord
    );

    renderWithProviders(
      <PrescriptionEditor
        consultation={CONSULTATION_FIXTURE}
        canWritePrescription={true}
      />
    );

    // Wait for loading -> header renders read-only doctor & patient
    expect(
      await screen.findByText(/authenticated clinical header/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/BMDC-SYN-7001/)).toBeInTheDocument();

    // Add 2 medication rows and remove the 2nd row
    await user.click(
      screen.getByRole("button", { name: /add another medication entry/i })
    );
    await user.click(
      screen.getByRole("button", { name: /add another medication entry/i })
    );
    expect(screen.getAllByText(/medication entry/i)).toHaveLength(2);

    await user.click(
      screen.getByRole("button", { name: /remove medication entry 2/i })
    );
    expect(screen.getAllByText(/medication entry/i)).toHaveLength(1);

    await user.type(
      screen.getByLabelText(/clinical assessment/i),
      "Synthetic clinical assessment note"
    );
    await user.type(
      screen.getByPlaceholderText("Enter medicine name"),
      "Synthetic Supplement A"
    );
    await user.type(screen.getByPlaceholderText("Enter strength"), "10mg");

    // Save Draft
    await user.click(screen.getByRole("button", { name: /save draft/i }));
    await waitFor(() => {
      expect(prescriptionService.saveDraft).toHaveBeenCalledWith(
        "apt-rx-1",
        expect.objectContaining({
          clinicalAssessment: "Synthetic clinical assessment note",
          medicines: expect.arrayContaining([
            expect.objectContaining({
              name: "Synthetic Supplement A",
              strength: "10mg",
            }),
          ]),
        })
      );
    });

    // Preview Draft -> displays explicit DRAFT — NOT ISSUED banner
    await user.click(
      screen.getByRole("button", { name: /review prescription before issuing/i })
    );
    expect(
      (await screen.findAllByText(/draft — not issued/i)).length
    ).toBeGreaterThanOrEqual(1);

    // Explicit Issue Confirmation
    await user.click(
      screen.getByRole("button", { name: /issue prescription/i })
    );
    expect(
      await screen.findByText(/issue this prescription\?/i)
    ).toBeInTheDocument();

    const confirmBtns = screen.getAllByRole("button", {
      name: /issue prescription/i,
    });
    await user.click(confirmBtns[confirmBtns.length - 1]);

    await waitFor(() => {
      expect(prescriptionService.issuePrescription).toHaveBeenCalledTimes(1);
    });

    // Once issued, shows readonly issued prescription viewer & prevents silent overwrite
    expect(
      await screen.findByText(/cannot be silently overwritten/i)
    ).toBeInTheDocument();
  });
});

describe("Consultation Notes & Private Document Upload / Download", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: OPERATOR_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };
  });

  it("Journey 05: saves consultation notes, blocks invalid files, uploads private PDF, and triggers authenticated download", async () => {
    const user = userEvent.setup();

    vi.mocked(consultationNotesService.saveNotes).mockResolvedValueOnce({
      appointmentId: "apt-rx-1",
      consultationSummary: "Synthetic post-visit summary",
      patientInstructions: "Synthetic rest instructions",
      visibility: "patient_visible",
      updatedAt: "2026-12-28T11:25:00Z",
    });

    const uploadedDoc = {
      id: "doc-uploaded-1",
      appointmentId: "apt-rx-1",
      displayName: "visit-summary.pdf",
      issuedAt: "2026-12-28T11:26:00Z",
      mimeType: "application/pdf",
      fileSize: 4096,
      visibility: "patient_visible" as const,
      canDelete: false,
    };

    vi.mocked(consultationNotesService.getDocuments)
      .mockResolvedValueOnce([])
      .mockResolvedValue([uploadedDoc]);
    vi.mocked(consultationNotesService.uploadAttachment).mockResolvedValueOnce(
      uploadedDoc
    );
    vi.mocked(
      prescriptionService.downloadConsultationNote
    ).mockResolvedValueOnce({
      blob: new Blob(["pdf"], { type: "application/pdf" }),
      filename: "visit-summary.pdf",
    });

    renderWithProviders(
      <div className="space-y-6">
        <ConsultationNotesEditor appointmentId="apt-rx-1" />
        <DocumentUploader appointmentId="apt-rx-1" />
        <DocumentList appointmentId="apt-rx-1" />
      </div>
    );

    // Save consultation notes
    await user.type(
      screen.getByLabelText(/consultation summary/i),
      "Synthetic post-visit summary"
    );
    await user.click(
      screen.getByRole("button", { name: /save & share notes/i })
    );

    await waitFor(() => {
      expect(consultationNotesService.saveNotes).toHaveBeenCalledWith(
        "apt-rx-1",
        expect.objectContaining({
          consultationSummary: "Synthetic post-visit summary",
          visibility: "patient_visible",
        })
      );
    });

    const fileInput = screen.getByLabelText(
      /select consultation attachment file/i
    ) as HTMLInputElement;

    // Reject unsupported .txt file
    const badFile = new File(["plain text"], "note.txt", { type: "text/plain" });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(
      await screen.findByText(/only pdf, jpeg, or png/i)
    ).toBeInTheDocument();

    // Select valid PDF and upload to protected backend storage
    const goodPdf = new File([new Uint8Array(2048)], "visit-summary.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [goodPdf] } });
    expect(await screen.findByText("visit-summary.pdf")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => {
      expect(consultationNotesService.uploadAttachment).toHaveBeenCalledWith(
        "apt-rx-1",
        expect.objectContaining({
          file: goodPdf,
          visibility: "patient_visible",
        }),
        expect.any(Object)
      );
    });

    // Document appears in DocumentList cleanly & triggers protected download
    const downloadBtn = await screen.findByRole("button", {
      name: /download consultation document visit-summary\.pdf/i,
    });
    expect(downloadBtn).toBeInTheDocument();
    await user.click(downloadBtn);

    await waitFor(() => {
      expect(prescriptionService.downloadConsultationNote).toHaveBeenCalledWith(
        "apt-rx-1",
        "doc-uploaded-1",
        "visit-summary.pdf"
      );
    });
  });
});
