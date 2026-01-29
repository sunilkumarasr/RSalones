export interface CustomerData {
  id: number;
  date_joined: string;
  cust_reg_id: string;
  status: number;
  gender: string | null;
  age: number | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  google_map_url: string | null;
  user: number;
}
