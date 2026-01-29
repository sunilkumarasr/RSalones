export class ServiceBasedSubItemsListing {
  buss_sub_service__id: number;
  buss_sub_service__service_name: string;
  buss_sub_service__image?: string;

  constructor(data: any) {
    this.buss_sub_service__id = data.buss_sub_service__id;
    this.buss_sub_service__service_name = data.buss_sub_service__service_name;
    this.buss_sub_service__image = data.buss_sub_service__image;
  }
}
