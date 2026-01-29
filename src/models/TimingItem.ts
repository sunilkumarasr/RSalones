export interface TimeData {
  id: number;
  time: string;
  status: number;
}

export interface TimingItem {
  id: number;
  open_time_data: TimeData;
  close_time_data: TimeData;
  day: string;
  is_closed: boolean;
  status: number;
  created_at: string;
  updated_at: string;
  business: number;
  open_time: number;
  close_time: number;
}
