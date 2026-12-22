export interface HotspotDto {
  id: number;
  lat: number;
  lng: number;
  /** Mean cleanliness (0-100, 100 = clean) of the merged reports. */
  cleanliness: number;
  reportCount: number;
  status: "OPEN" | "ESCALATED" | "DISPATCHED" | "RESOLVED";
  label?: string;
  segmentName?: string;
  createdAt: string;
  lastUpdatedAt: string;
}

export interface StreetSegmentDto {
  id: number;
  name: string;
  district?: string;
  lat: number;
  lng: number;
  /** 0–100, 100 = clean; null until the street has been scored. */
  aiCleanlinessScore: number | null;
  recentReportCount: number;
  facultyShortCode?: string;
  facultyName?: string;
  facultyColor?: string;
  lastEvaluatedAt: string;
}

export interface FacultyDto {
  id: number;
  name: string;
  shortCode: string;
  color: string;
  emoji: string;
  members: number;
  points: number;
  territoryGeoJson?: string;
}

export interface LeaderboardEntry {
  id: number;
  name: string;
  shortCode: string;
  color: string;
  emoji: string;
  points: number;
  rank: number;
}

export interface WorkOrderDto {
  id: number;
  planonRef?: string;
  hotspotId?: number;
  status: "PENDING" | "DISPATCHED" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  crew?: string;
  summary?: string;
  lat?: number;
  lng?: number;
  createdAt: string;
  dispatchedAt?: string;
  completedAt?: string;
}

export interface RedemptionDto {
  id: number;
  rewardId: number;
  title: string;
  sponsor: string;
  voucherCode: string;
  costPoints: number;
  redeemedAt: string;
}

export interface RedeemResponse {
  redemption: RedemptionDto;
  pointsLeft: number;
}

export interface RewardItemDto {
  id: number;
  title: string;
  description: string;
  sponsor: string;
  imageRef?: string;
  category: string;
  costPoints: number;
  stock: number;
}

export interface DayStats {
  /** ISO date (Europe/Brussels calendar day). */
  date: string;
  reports: number;
  /** The day's mean score, or null without reports. */
  cleanliness: number | null;
}

export interface TagCount {
  /** As the AI wrote it: lower case, words joined by underscores. */
  tag: string;
  reports: number;
}

export interface StatsDto {
  totalReports: number;
  totalHotspots: number;
  openHotspots: number;
  totalOrders: number;
  dispatchedOrders: number;
  completedOrders: number;
  avgCleanliness: number;
  /** The last 14 days, today last. `topTags` and `reportsByWeekdayHour` cover the same days. */
  days: DayStats[];
  topTags: TagCount[];
  /** `[weekday][hour]` in Leuven time, weekday 0 = Monday. */
  reportsByWeekdayHour: number[][];
  topHotspots: HotspotDto[];
}

export interface FeedItemDto {
  id: number;
  username: string;
  facultyShortCode?: string;
  facultyEmoji?: string;
  facultyColor?: string;
  photoUrl?: string;
  lat?: number;
  lng?: number;
  segmentName?: string;
  cleanlinessScore?: number;
  userRating?: number;
  tags?: string;
  /** The AI inspector's one-line assessment, when it gave one. */
  description?: string;
  reportedAt: string;
}

export interface FeedPage {
  content: FeedItemDto[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export type Role = "USER" | "CREW";

export interface AuthUser {
  id: number;
  email: string;
  facultyShortCode?: string;
  role: Role;
  /** Personal points, earned by their own reports and spent on rewards. */
  points: number;
  /** Only returned by login/register; kept client-side afterwards. */
  token: string;
}

export interface PredictPoint {
  lat: number;
  lng: number;
  likelihood: number;
}

export interface PredictionGrid {
  /** Leuven local time the grid is for. */
  at: string;
  /** False when the ML service is down; `points` is then empty. */
  available: boolean;
  points: PredictPoint[];
}

export interface HourPeak {
  hour: number;
  /** The highest likelihood anywhere in the city at that hour. */
  likelihood: number;
  /** The known spot closest to that peak, e.g. "Oude Markt". */
  near: string;
}

export interface PredictionProfile {
  date: string;
  /** False when the ML service is down; `hours` is then empty. */
  available: boolean;
  hours: HourPeak[];
}

/** The AI's verdict on a photo sent from the browser. */
export interface DemoReportResult {
  reportId: number;
  hotspotId: number;
  photoUrl: string;
  /** False when the AI was unreachable and `score` is a placeholder. */
  aiAvailable: boolean;
  score: number;
  label: string;
  description?: string | null;
  tags: string[];
}

export interface DemoReportForm {
  photo: Blob;
  lat: number;
  lng: number;
  clan?: string;
}
