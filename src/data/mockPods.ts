import { Pod } from '@/types/office';

export const mockPods: Pod[] = [
  {
    id: 'pod-1',
    name: 'Pod A',
    model: 'Framery Duo',
    capacity: 2,
    status: 'available',
    features: ['Ventilation', 'Lighting', '4K Screen'],
  },
    {
        id: 'pod-2',
        name: 'Pod B',
        model: 'Framery 1',
        capacity: 1,
        status: 'cleaning',
        features: ['Ventilation', 'Lighting', 'Soundproofing'],
    },
    {
        id: 'pod-3',
        name: 'Pod C',
        model: 'Framery Duo',
        capacity: 2,
        status: 'reserved',
        features: ['Ventilation', 'Lighting', 'Adjustable Desk'],
    },
    {
        id: 'pod-4',
        name: 'Pod D',
        model: 'Framery Grp',
        capacity: 4,
        status: 'available',
        features: ['Ventilation', 'Lighting', 'Soundproofing', 'Adjustable Desk'],
    },
    {
        id: 'pod-5',
        name: 'Pod E',
        model: 'Framery Meet',
        capacity: 6,
        status: 'out_of_order',
        features: ['Ventilation', 'Lighting', 'Whiteboard', 'Presence Sensor'],
    },
    {
        id: 'pod-6',
        name: 'Pod F',
        model: 'Framery Duo',
        capacity: 2,
        status: 'available',
        features: ['Ventilation', 'Lighting', '4K Screen', 'Power Outlets'],
    },
    {
        id: 'pod-7',
        name: 'Pod G',
        model: 'Framery 1',
        capacity: 1,
        status: 'reserved',
        features: ['Ventilation', 'Lighting', 'Adjustable Desk', 'Soundproofing'],
    }
];