import { CustomerData } from '../CartItems/CustomerData';
import { ListingData } from '../CartItems/ListingData';
import { SubSubSubServiceData } from '../CartItems/SubSubSubServiceData';

export interface CartItem {
  id: number;
  customer_data: CustomerData;
  listing_data: ListingData;
  service_data: any | null; // keep as any if details unknown
  sub_service_data: any | null;
  sub_sub_service_data: any | null;
  sub_sub_sub_service_data: SubSubSubServiceData | null;
  cost: string;
  cost_label: string;
  gender: string;
  quantity: number;
  total_amount: string;
  payment_status: string;
  is_active: boolean;
  status: number;
  created_at: string;
  updated_at: string;
  customer: number;
  business_listing: number;
  service: number | null;
  sub_service: number | null;
  sub_sub_service: number | null;
  sub_sub_sub_service: number | null;
}
