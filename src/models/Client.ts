export class Client {
  id: number;
  client_reg_id: string;

  constructor(data: any) {
    this.id = data.id;
    this.client_reg_id = data.client_reg_id;
  }
}
