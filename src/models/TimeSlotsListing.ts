export class TimeSlotsListing {
  id: number;
  time: string;
  status: number;

  constructor(data: any) {
    this.id = data.id ?? 0;
    this.time = data.time ?? '';
    this.status = data.status ?? 0;
  }
}
