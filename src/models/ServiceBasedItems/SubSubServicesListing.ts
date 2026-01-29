export class SubSubServicesListing {
  id: number;
  service_name: string;
  description?: string;
  image?: string;
  cost?: string;
  cost_label?: string;
  cart_status?: string;
  cart_item_id?: string;

  constructor(data: any) {
    this.id = data.id;
    this.service_name = data.service_name;
    this.description = data.description;
    this.image = data.image;
    this.cost = data.cost;
    this.cost_label = data.cost_label;
    this.cart_status = data.cart_status;
    this.cart_item_id = data.cart_item_id;
  }
}
