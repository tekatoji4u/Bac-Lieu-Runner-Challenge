export type Department = { id: number; name: string; sort_order: number };

export type AppUser = {
  id: string;
  username: string;
  password_hash: string;
  full_name: string;
  department_id: number | null;
  target_km: number;
  role: "user" | "admin";
  is_active: boolean;
  strava_athlete_id: number | null;
  strava_athlete_name: string | null;
  strava_access_token: string | null;
  strava_refresh_token: string | null;
  strava_expires_at: number | null;
  strava_last_sync_at: string | null;
  created_at: string;
};

export type Program = {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  target_options: number[];
  registration_open: boolean;
  min_distance_km: number;
  min_pace_sec: number;
  max_pace_sec: number;
  allow_manual: boolean;
  pace_rank_min_km: number;
  require_approval: boolean;
  cert_org: string;
  cert_title: string;
  cert_body: string;
  cert_signer_name: string;
  cert_signer_title: string;
  cert_location: string;
  cert_template: string;
};

export type Activity = {
  id: number;
  user_id: string;
  name: string | null;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  distance_m: number;
  moving_time_s: number;
  elapsed_time_s: number;
  manual: boolean;
  flagged: boolean;
  review: "approved" | "rejected" | null;
  review_note: string | null;
  source: "strava" | "manual";
  evidence_url: string | null;
  photo_path: string | null;
  submitted_at: string | null;
};
