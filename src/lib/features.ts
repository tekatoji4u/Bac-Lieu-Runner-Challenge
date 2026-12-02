// Kết nối Strava chỉ bật khi đã cấu hình app Strava (gói Strava trả phí của chủ app)
export const stravaEnabled = () => Boolean(process.env.STRAVA_CLIENT_ID);
