jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock("@/db/database", () => ({
  getDatabase: jest.fn(),
  isoNow: () => "2026-01-01T00:00:00.000Z",
  randomId: () => "id-1",
}));
jest.mock("@/repositories/userRepository", () => ({
  getActiveUser: jest.fn(),
  updateUserProfile: jest.fn(),
}));
jest.mock("@/onboarding/onboardingRepository", () => ({
  deleteAllOutbox: jest.fn(),
  enqueueOutbox: jest.fn(),
}));
jest.mock("@/onboarding/pendingBirthDate", () => ({
  clearSensitiveOnboardingDraft: jest.fn(),
}));
jest.mock("@/onboarding/outbox", () => ({
  flushOutbox: jest.fn(),
}));
jest.mock("@/stores/appStores", () => ({
  useSessionStore: {
    getState: () => ({
      onboardingVariant: "v3",
      setSession: jest.fn(),
    }),
  },
}));

import {
  deleteAllOutbox,
  enqueueOutbox,
} from "@/onboarding/onboardingRepository";
import { clearSensitiveOnboardingDraft } from "@/onboarding/pendingBirthDate";
import { persistOnboardingWrite } from "@/onboarding/useOnboardingState";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";

const mockUser = {
  id: "u1",
  profileJson: null,
  onboardingStep: 0,
  accountState: "onboarding" as const,
  onboardingCompletedAt: null,
  consentGrantedAt: null,
  goal: "health",
  trainingDaysPerWeek: 3,
  targetSleepHours: 7,
};

describe("persistOnboardingWrite blocked guard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getActiveUser as jest.Mock).mockResolvedValue(mockUser);
    (updateUserProfile as jest.Mock).mockResolvedValue(mockUser);
    (deleteAllOutbox as jest.Mock).mockResolvedValue(undefined);
    (enqueueOutbox as jest.Mock).mockResolvedValue({});
    (clearSensitiveOnboardingDraft as jest.Mock).mockResolvedValue(undefined);
  });

  it("clears sensitive draft and outbox without enqueueing when blocked", async () => {
    await persistOnboardingWrite({
      op: "consent",
      payload: { client_id: "c1", age_confirmed: false },
      accountState: "blocked",
      onboardingStep: 0,
    });

    expect(clearSensitiveOnboardingDraft).toHaveBeenCalled();
    expect(deleteAllOutbox).toHaveBeenCalled();
    expect(enqueueOutbox).not.toHaveBeenCalled();
  });
});