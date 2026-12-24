import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { AUTH_QUERY_KEY } from "@/features/auth/utils/auth.utils";
import { AvatarUploader } from "@/features/profile/components/avatar-uploader";
import { ProfileView } from "@/features/profile/components/profile-view";
import {
  personalInfoSchema,
  validateAvatarFile,
} from "@/features/profile/schemas/profile.schema";
import { profileService } from "@/features/profile/services/profile.service";
import type { UserProfile } from "@/features/profile/types/profile.types";
import { ApiClientError } from "@/lib/api";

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

vi.mock("@/features/profile/services/profile.service", () => ({
  profileService: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    uploadAvatar: vi.fn(),
  },
}));

const BASE_USER: AuthUser = {
  id: "user-p-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  profileImage: "https://i.ibb.co/existing/avatar.jpg",
  role: "patient",
  accountStatus: "active",
  createdAt: "2026-01-12T08:00:00.000Z",
};

const BASE_PROFILE: UserProfile = {
  id: "user-p-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  phone: "+880 1711-223344",
  bio: "Dhaka patient profile.",
  profileImage: "https://i.ibb.co/existing/avatar.jpg",
  role: "patient",
  accountStatus: "active",
  createdAt: "2026-01-12T08:00:00.000Z",
  updatedAt: "2026-03-10T10:00:00.000Z",
};

function createTestClient() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  client.setQueryData(AUTH_QUERY_KEY, BASE_USER);
  return client;
}

describe("Profile & Avatar Validation Schemas", () => {
  it("validates international names, flexible phone formats, and biography length", () => {
    expect(
      personalInfoSchema.safeParse({
        name: "Dr. Jean-Luc O'Connor",
        phone: "+880 1711-223344",
        bio: "Interested in preventive cardiology.",
      }).success
    ).toBe(true);

    expect(
      personalInfoSchema.safeParse({
        name: "Nusrat",
        phone: "123",
        bio: "",
      }).success
    ).toBe(false);

    expect(
      personalInfoSchema.safeParse({
        name: "   ",
        phone: "",
        bio: "",
      }).success
    ).toBe(false);

    expect(
      personalInfoSchema.safeParse({
        name: "Nusrat Jahan",
        phone: "",
        bio: "x".repeat(801),
      }).success
    ).toBe(false);
  });

  it("accepts JPEG/PNG/WebP avatars <= 5MB and rejects unsupported or oversized files", () => {
    const validPng = new File(["png-data"], "portrait.png", {
      type: "image/png",
    });
    expect(validateAvatarFile(validPng).valid).toBe(true);

    const validWebp = new File(["webp-data"], "portrait.webp", {
      type: "image/webp",
    });
    expect(validateAvatarFile(validWebp).valid).toBe(true);

    const pdfFile = new File(["pdf"], "license.pdf", {
      type: "application/pdf",
    });
    expect(validateAvatarFile(pdfFile).valid).toBe(false);

    const svgFile = new File(["<svg/>"], "avatar.svg", {
      type: "image/svg+xml",
    });
    expect(validateAvatarFile(svgFile).valid).toBe(false);

    const hugeFile = new File([new Uint8Array(6 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });
    expect(validateAvatarFile(hugeFile).valid).toBe(false);
  });
});

describe("ProfileView editing, read-only fields, dirty cancellation & cache sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: BASE_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
    vi.mocked(profileService.getProfile).mockResolvedValue(BASE_PROFILE);
  });

  it("displays read-only email & role and saves only editable fields to PATCH /api/profile", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    vi.mocked(profileService.updateProfile).mockResolvedValueOnce({
      ...BASE_PROFILE,
      name: "Nusrat Jahan Chowdhury",
      phone: "+880 1811-556677",
      bio: "Updated bio for consultations.",
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ProfileView />
      </QueryClientProvider>
    );

    const nameInput = await screen.findByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const roleInput = screen.getByLabelText(/account role/i);

    // Email and role are strictly read-only/disabled
    expect(emailInput).toBeDisabled();
    expect(roleInput).toBeDisabled();

    await user.clear(nameInput);
    await user.type(nameInput, "Nusrat Jahan Chowdhury");

    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.clear(phoneInput);
    await user.type(phoneInput, "+880 1811-556677");

    const bioInput = screen.getByLabelText(/biography/i);
    await user.clear(bioInput);
    await user.type(bioInput, "Updated bio for consultations.");

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(profileService.updateProfile).toHaveBeenCalledWith({
        name: "Nusrat Jahan Chowdhury",
        phone: "+880 1811-556677",
        bio: "Updated bio for consultations.",
      });
    });

    // Global auth cache updated synchronously so navbar/sidebar reflect the new name
    const cachedAuth = queryClient.getQueryData<AuthUser>(AUTH_QUERY_KEY);
    expect(cachedAuth?.name).toBe("Nusrat Jahan Chowdhury");
    expect(toast.success).toHaveBeenCalledWith(
      "Your profile has been updated successfully.",
      expect.anything()
    );
  });

  it("uses ConfirmDialog when cancelling dirty changes and preserves edits on failed save", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    vi.mocked(profileService.updateProfile).mockRejectedValueOnce(
      new ApiClientError({ status: 500, message: "Server error" })
    );

    render(
      <QueryClientProvider client={queryClient}>
        <ProfileView />
      </QueryClientProvider>
    );

    const nameInput = await screen.findByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Unsaved Name");

    // Failed save keeps user's typed text intact
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
    expect(nameInput).toHaveValue("Unsaved Name");

    // Clicking Cancel opens confirmation dialog (no window.confirm)
    await user.click(screen.getByRole("button", { name: /^cancel$/i }));
    expect(
      await screen.findByText(/discard unsaved profile changes/i)
    ).toBeInTheDocument();

    // Confirming discard resets form back to saved value
    await user.click(screen.getByRole("button", { name: /discard changes/i }));
    await waitFor(() => {
      expect(nameInput).toHaveValue("Nusrat Jahan");
    });
  });
});

describe("AvatarUploader (backend-proxied ImgBB upload flow)", () => {
  const originalCreateObjectUrl = URL.createObjectURL;
  const originalRevokeObjectUrl = URL.revokeObjectURL;

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: BASE_USER,
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
    URL.createObjectURL = vi.fn(() => "blob:caresync-preview-1");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectUrl;
    URL.revokeObjectURL = originalRevokeObjectUrl;
  });

  it("validates file, previews locally, uploads via POST /api/profile/avatar, and syncs auth cache", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    vi.mocked(profileService.uploadAvatar).mockResolvedValueOnce({
      profileImage: "https://i.ibb.co/new/uploaded-avatar.webp",
    });

    render(
      <QueryClientProvider client={queryClient}>
        <AvatarUploader
          userName={BASE_PROFILE.name}
          currentImage={BASE_PROFILE.profileImage}
        />
      </QueryClientProvider>
    );

    const input = screen.getByLabelText(/upload profile image file/i);

    // Reject unsupported file immediately without calling API
    const badFile = new File(["pdf"], "doc.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [badFile] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /unsupported image format/i
    );
    expect(profileService.uploadAvatar).not.toHaveBeenCalled();

    // Select valid PNG -> local preview + confirm button shown
    const goodFile = new File(["valid-png"], "photo.png", {
      type: "image/png",
    });
    fireEvent.change(input, { target: { files: [goodFile] } });

    const confirmBtn = await screen.findByRole("button", {
      name: /confirm upload/i,
    });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(profileService.uploadAvatar).toHaveBeenCalledWith(
        goodFile,
        expect.objectContaining({
          signal: expect.any(AbortSignal),
          onUploadProgress: expect.any(Function),
        })
      );
    });

    const cachedAuth = queryClient.getQueryData<AuthUser>(AUTH_QUERY_KEY);
    expect(cachedAuth?.profileImage).toBe(
      "https://i.ibb.co/new/uploaded-avatar.webp"
    );
  });

  it("preserves previous avatar and allows retry if backend ImgBB proxy upload fails", async () => {
    const user = userEvent.setup();
    const queryClient = createTestClient();

    vi.mocked(profileService.uploadAvatar).mockRejectedValueOnce(
      new ApiClientError({
        status: 502,
        message: "Image upload service unavailable",
      })
    );

    render(
      <QueryClientProvider client={queryClient}>
        <AvatarUploader
          userName={BASE_PROFILE.name}
          currentImage={BASE_PROFILE.profileImage}
        />
      </QueryClientProvider>
    );

    const input = screen.getByLabelText(/upload profile image file/i);
    const file = new File(["valid-jpg"], "photo.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await user.click(
      await screen.findByRole("button", { name: /confirm upload/i })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Image upload service unavailable",
        expect.anything()
      );
    });

    // Previous avatar untouched in auth cache, and pending selection stays ready for retry
    expect(queryClient.getQueryData<AuthUser>(AUTH_QUERY_KEY)?.profileImage).toBe(
      BASE_PROFILE.profileImage
    );
    expect(
      screen.getByRole("button", { name: /retry upload/i })
    ).toBeInTheDocument();
  });
});
