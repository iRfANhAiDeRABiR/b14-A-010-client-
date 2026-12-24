import { z } from "zod";

export const attendanceUpdateSchema = z.object({
  attendance: z.enum(["Present", "Absent"], {
    message: "Please choose Present or Absent.",
  }),
});

export const consultationProgressUpdateSchema = z.object({
  consultationProgress: z.enum(["In-Progress", "Completed"], {
    message: "Invalid consultation progress transition.",
  }),
});

export type AttendanceUpdateFormValues = z.infer<typeof attendanceUpdateSchema>;
export type ConsultationProgressFormValues = z.infer<
  typeof consultationProgressUpdateSchema
>;
