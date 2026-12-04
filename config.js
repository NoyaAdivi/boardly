// Live sync between devices uses Supabase Realtime (broadcast and presence only, no tables).
// Leave both values empty and Boardly still works on one device and between its tabs.
// Both values are public by design: Project Settings > API in Supabase.
window.BOARDLY_CONFIG = {
  supabaseUrl: 'https://jxjjjhwdavfwbabynrxh.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4ampqaHdkYXZmd2JhYnlucnhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUwODAwMDcsImV4cCI6MjExMDY1NjAwN30.YHxxVivR3zCo1ZmICJHtLsBQcWmPNFdXCLmdo7dYaO0'
};
