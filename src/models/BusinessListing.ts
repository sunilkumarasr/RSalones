import { Client } from '../models/Client';
import { Category } from '../models/Category';
import { BusinessGalleryItem } from "../models/BusinessGalleryItem";

export class BusinessListing {
  id: number;
  client_data: Client | null;
  category_data: Category | null; // Allow null
  business_gallery: BusinessGalleryItem[];
  business_videos: any[];
  listing_id: string;
  title: string;
  description: string;
  mobile_no: string;
  whatsapp_no: string;
  email_id: string;
  gender: string;
  slug: string;
  gst: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude: string;
  longitude: string;
  google_map_url: string;
  tags: string;
  features: string;
  details: string;
  date_joined: string;
  status: number;
  approval_status: string;
  remark: string;
  client: number;
  bus_category: number;

  constructor(data: any) {
    this.id = data.id;
    this.client_data = data?.client_data ? new Client(data.client_data) : null;
    this.category_data = data?.category_data ? new Category(data.category_data) : null;
    this.business_gallery = data.business_gallery || [];
    this.business_videos = data.business_videos || [];
    this.listing_id = data.listing_id;
    this.title = data.title;
    this.description = data.description;
    this.mobile_no = data.mobile_no;
    this.whatsapp_no = data.whatsapp_no;
    this.email_id = data.email_id;
    this.gender = data.gender;
    this.slug = data.slug;
    this.gst = data.gst;
    this.address_line1 = data.address_line1;
    this.address_line2 = data.address_line2;
    this.city = data.city;
    this.state = data.state;
    this.postal_code = data.postal_code;
    this.country = data.country;
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.google_map_url = data.google_map_url;
    this.tags = data.tags;
    this.features = data.features;
    this.details = data.details;
    this.date_joined = data.date_joined;
    this.status = data.status;
    this.approval_status = data.approval_status;
    this.remark = data.remark;
    this.client = data.client;
    this.bus_category = data.bus_category;
  }

  // Optional utility method
  getFullAddress(): string {
    return `${this.address_line1}, ${this.address_line2}, ${this.city}, ${this.state} ${this.postal_code}, ${this.country}`;
  }

  isApproved(): boolean {
    return this.approval_status === 'approved';
  }
}
