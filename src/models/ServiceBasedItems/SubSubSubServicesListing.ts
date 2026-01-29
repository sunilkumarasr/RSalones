export class SubSubSubServicesListing {
  id: number;
  service_name: string;
  description?: string;
  image?: string;
  custom_cost?: string;
  custom_cost_label?: string;
  gender?: string;
  cart_status?: boolean;
  parentSubServiceId?: number;

  constructor(data: any, parentSubServiceId?: number) {
    this.id = data.id;
    this.service_name = data.service_name;
    this.description = data.description;
    this.image = data.image;
    this.custom_cost = data.custom_cost;
    this.custom_cost_label = data.custom_cost_label;
    this.gender = data.gender;
    this.cart_status = data.cart_status;
    this.parentSubServiceId = parentSubServiceId;
  }
}
