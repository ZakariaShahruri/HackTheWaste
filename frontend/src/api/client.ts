import { request } from "./http";
import type {
  AuthUser,
  DemoReportForm,
  DemoReportResult,
  FacultyDto,
  FeedPage,
  HotspotDto,
  LeaderboardEntry,
  PredictionGrid,
  PredictionProfile,
  RedeemResponse,
  RedemptionDto,
  RewardItemDto,
  StatsDto,
  StreetSegmentDto,
  WorkOrderDto,
} from "./types";

type Signal = AbortSignal | undefined;

export const api = {
  register: (email: string, password: string, facultyShortCode?: string) =>
    request<AuthUser>("/auth/register", {
      method: "POST",
      json: { email, password, facultyShortCode, consentGiven: true },
    }),
  login: (email: string, password: string) =>
    request<AuthUser>("/auth/login", { method: "POST", json: { email, password } }),
  me: (signal?: Signal) => request<AuthUser>("/auth/me", { signal }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),

  stats: (signal?: Signal) => request<StatsDto>("/stats", { signal }),
  hotspots: (signal?: Signal) => request<HotspotDto[]>("/hotspots", { signal }),
  activeHotspots: (signal?: Signal) => request<HotspotDto[]>("/hotspots/active", { signal }),
  segments: (signal?: Signal) => request<StreetSegmentDto[]>("/segments", { signal }),
  faculties: (signal?: Signal) => request<FacultyDto[]>("/faculties", { signal }),
  leaderboard: (signal?: Signal) => request<LeaderboardEntry[]>("/leaderboard", { signal }),
  workOrders: (signal?: Signal) => request<WorkOrderDto[]>("/work-orders", { signal }),
  completeWorkOrder: (id: number) =>
    request<WorkOrderDto>(`/work-orders/${id}/complete`, { method: "POST" }),
  rewards: (signal?: Signal) => request<RewardItemDto[]>("/rewards", { signal }),
  redeemReward: (id: number) => request<RedeemResponse>(`/rewards/${id}/redeem`, { method: "POST" }),
  myRedemptions: (signal?: Signal) => request<RedemptionDto[]>("/rewards/mine", { signal }),
  feed: (page = 0, size = 12, clan?: string, signal?: Signal) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (clan) params.set("clan", clan);
    return request<FeedPage>(`/feed?${params}`, { signal });
  },

  submitDemoReport: ({ photo, lat, lng, clan }: DemoReportForm) => {
    const form = new FormData();
    form.set("photo", photo, "photo.jpg");
    form.set("lat", String(lat));
    form.set("lng", String(lng));
    if (clan) form.set("clan", clan);
    return request<DemoReportResult>("/demo-reports", { method: "POST", body: form });
  },

  /** `day` 0 = Monday; the backend resolves it to the coming date in Leuven time. */
  predictGrid: (day: number, hour: number, steps: number, signal?: Signal) => {
    const params = new URLSearchParams({ day: String(day), hour: String(hour), steps: String(steps) });
    return request<PredictionGrid>(`/predictions/grid?${params}`, { signal });
  },
  /** The grid's peak for each hour of that day. Same `steps`, same peaks as the grid. */
  predictProfile: (day: number, steps: number, signal?: Signal) => {
    const params = new URLSearchParams({ day: String(day), steps: String(steps) });
    return request<PredictionProfile>(`/predictions/profile?${params}`, { signal });
  },
};
