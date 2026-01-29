export class SeviceListing {
  buss_service__id: string;
  buss_service__service_name: string;
  buss_service__image: string;

  constructor(
    buss_service__id: string,
    buss_service__service_name: string,
    buss_service__image: string
  ) {
    this.buss_service__id = buss_service__id;
    this.buss_service__service_name = buss_service__service_name;
    this.buss_service__image = buss_service__image;
  }
}
