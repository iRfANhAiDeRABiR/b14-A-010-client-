import type {
  AIChatRequest,
  AIChatResponseData,
  RecommendedDoctor,
} from "@/features/ai-assistant/types/ai-chat.types";
import { DEMO_FEATURED_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";

function toRecommendedDoctor(
  doc: (typeof DEMO_FEATURED_DOCTORS)[number]
): RecommendedDoctor {
  return {
    id: doc.id,
    fullName: doc.fullName,
    professionalTitle: doc.professionalTitle ?? null,
    profileImage: doc.profileImage ?? null,
    department: doc.department,
    experience: doc.experience,
    clinic: {
      id: doc.clinic.id,
      name: doc.clinic.name,
      city: doc.clinic.city,
    },
    consultationFee: doc.consultationFee,
    consultationModes: doc.consultationModes,
    averageRating: doc.averageRating,
    totalReviews: doc.totalReviews,
    isVerified: doc.isVerified,
    nextAvailableSlot: doc.nextAvailableSlot ?? null,
    availableSlotCount: doc.availableSlotCount,
    hasAvailableSlots: doc.hasAvailableSlots,
  };
}

/**
 * Isolated synthetic preview responses strictly enabled when
 * NODE_ENV === "development" && NEXT_PUBLIC_ENABLE_DEMO_DATA === "true".
 * Never used in production or as a fallback when live Gemini backend fails.
 */
export function getDemoAIChatResponse(
  request: AIChatRequest
): AIChatResponseData {
  const lower = request.message.toLowerCase();
  const isBangla =
    request.language === "bn" || /[\u0980-\u09FF]/.test(request.message);

  if (lower.includes("emergency preview") || lower.includes("severe chest")) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "emergency",
      safetyGuidance:
        "If someone is experiencing acute chest pain, trouble breathing, sudden weakness, or collapse, seek immediate emergency medical care.",
      reply:
        "Based on the urgent concerns you mentioned, please do not wait for a scheduled appointment or AI guidance.\n\n- Call emergency services or go to the nearest emergency hospital department immediately.\n- Have someone stay with you if safe while arranging emergency transport.",
      recommendedDepartment: null,
      recommendedDoctors: [],
      followUpQuestions: [],
      disclaimer:
        "CareSync AI cannot handle medical emergencies or replace emergency responders.",
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  if (isBangla) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "routine",
      reply:
        "আপনার স্বাস্থ্যগত বিষয়ে প্রাথমিক ধারণা দিতে আমি সাহায্য করতে পারি।\n\n### পরামর্শের আগে যা প্রস্তুত রাখতে পারেন\n- সমস্যাটি কতদিন ধরে হচ্ছে তা লিখে রাখুন\n- পূর্বে কোনো ওষুধ বা রিপোর্ট থাকলে সাথে রাখুন\n\nসাধারণ পরামর্শের জন্য আপনি **General Medicine** বিভাগের একজন নিবন্ধিত চিকিৎসকের সাথে পরামর্শ করতে পারেন।",
      recommendedDepartment: {
        id: "dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
        icon: "stethoscope",
        reason:
          "প্রাথমিক স্বাস্থ্য পরীক্ষা এবং উপযুক্ত বিশেষজ্ঞ নির্ধারণের জন্য General Medicine উপযুক্ত হতে পারে।",
      },
      recommendedDoctors: [],
      followUpQuestions: [
        "অনলাইন কনসালটেশন কীভাবে বুক করব?",
        "সাক্ষাতের আগে কী কী প্রস্তুতি নেওয়া উচিত?",
      ],
      disclaimer:
        "এই তথ্য শুধুমাত্র সাধারণ ধারণার জন্য; এটি কোনো চিকিৎসকের নির্ণয়ের বিকল্প নয়।",
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  if (lower.includes("headache") || lower.includes("migraine")) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "prompt",
      reply:
        "Recurring headaches can have several everyday or neurological triggers, and only a licensed physician can evaluate your individual history.\n\n### Helpful details to prepare for your consultation\n1. **Pattern & duration**: How often headaches occur and how long each episode lasts.\n2. **Associated symptoms**: Any sensitivity to light, nausea, vision changes, or neck stiffness.\n3. **Recent triggers**: Changes in sleep, hydration, screen time, or current medications.\n\nExploring **Neurology** may be helpful for persistent or recurring headache evaluations.",
      recommendedDepartment: {
        id: "preview-dept-neurology",
        name: "Neurology",
        slug: "neurology",
        icon: "brain",
        reason:
          "Neurologists evaluate recurring headaches, migraines, and nerve-related symptoms.",
      },
      recommendedDoctors: [
        toRecommendedDoctor(DEMO_FEATURED_DOCTORS[1]),
      ],
      followUpQuestions: [
        "What questions should I ask during a neurology visit?",
        "Can I book an online consultation for an initial headache review?",
      ],
      disclaimer:
        "General guidance only — not a medical diagnosis or prescription.",
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  if (lower.includes("heart") || lower.includes("cardio") || lower.includes("pressure")) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "prompt",
      reply:
        "Cardiovascular and blood-pressure related questions are typically assessed within **Cardiology**.\n\n- Bring any recent blood pressure readings or ECG reports if available.\n- Share medications or family history of cardiovascular care with your doctor.\n\n**Safety note**: If chest discomfort, shortness of breath, or dizziness is sudden or severe, seek emergency care immediately.",
      recommendedDepartment: {
        id: "preview-dept-cardiology",
        name: "Cardiology",
        slug: "cardiology",
        icon: "heart-pulse",
        reason:
          "Cardiology focuses on blood pressure, heart rhythm, and preventive heart evaluations.",
      },
      recommendedDoctors: [
        toRecommendedDoctor(DEMO_FEATURED_DOCTORS[0]),
      ],
      followUpQuestions: [
        "How do I compare consultation fees on CareSync?",
        "What blood pressure records help a cardiologist?",
      ],
      disclaimer:
        "CareSync AI provides general department guidance only.",
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  if (lower.includes("knee") || lower.includes("joint") || lower.includes("bone")) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "routine",
      reply:
        "Ongoing knee or joint discomfort is commonly evaluated by **Orthopedics** specialists.\n\n- Note whether stiffness is worse after waking up, walking stairs, or exercise.\n- Mention any past sprains, swelling, or imaging reports you already have.",
      recommendedDepartment: {
        id: "preview-dept-orthopedics",
        name: "Orthopedics",
        slug: "orthopedics",
        icon: "bone",
        reason:
          "Orthopedic surgeons assess knee, joint, spine, and musculoskeletal mobility concerns.",
      },
      recommendedDoctors: [
        toRecommendedDoctor(DEMO_FEATURED_DOCTORS[3]),
      ],
      followUpQuestions: [
        "Should I choose an in-person or online orthopedic visit?",
      ],
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  if (lower.includes("child") || lower.includes("pediatric") || lower.includes("kid")) {
    return {
      conversationId: request.conversationId || "demo-conv-ai-1",
      messageId: `demo-msg-${Date.now()}`,
      urgency: "routine",
      reply:
        "For infant, child, and adolescent healthcare needs, **Pediatrics** is the primary CareSync medical department.\n\n- Keep immunization history and recent fever or feeding notes ready before the consultation.",
      recommendedDepartment: {
        id: "preview-dept-pediatrics",
        name: "Pediatrics",
        slug: "pediatrics",
        icon: "baby",
        reason:
          "Pediatricians specialize in infant, child, and adolescent growth and health consultations.",
      },
      recommendedDoctors: [
        toRecommendedDoctor(DEMO_FEATURED_DOCTORS[2]),
      ],
      followUpQuestions: [
        "How do I view verified pediatricians in my city?",
      ],
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
    };
  }

  return {
    conversationId: request.conversationId || "demo-conv-ai-1",
    messageId: `demo-msg-${Date.now()}`,
    urgency: "routine",
    reply:
      "I can help you orient your health questions and find verified medical departments on CareSync.\n\n### Ways to proceed\n- **Browse Specialists**: Use filters by department, city, fee, and consultation mode.\n- **Start with General Medicine**: If you are unsure which specialty fits best, a general physician can guide next steps and referrals.",
    recommendedDepartment: {
      id: "dept-general-medicine",
      name: "General Medicine",
      slug: "general-medicine",
      icon: "stethoscope",
      reason:
        "General Medicine physicians provide primary assessments across broad everyday health questions.",
    },
    recommendedDoctors: [
      toRecommendedDoctor(DEMO_FEATURED_DOCTORS[0]),
      toRecommendedDoctor(DEMO_FEATURED_DOCTORS[1]),
    ],
    followUpQuestions: [
      "What should I discuss during my appointment?",
      "How do I find an available consultation slot?",
    ],
    disclaimer:
      "CareSync AI provides general health information and cannot diagnose conditions.",
    createdAt: new Date().toISOString(),
    isDemoPreview: true,
  };
}
