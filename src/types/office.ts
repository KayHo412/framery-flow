export type PodModel = 'Framery 1' | 'Framery Meet' | 'Framery Duo' | 'Framery Grp';

export interface Pod {
  id: string;
  name: string;
  model: PodModel;
  capacity: number;
  status: 'available' | 'cleaning' | 'reserved' | 'out_of_order' ;
  features: string[];
}

export interface Booking {
  id: string;
  podId: string;
  userId: string;
  startTime: Date;
  endTime: Date;
}