import { create } from 'zustand';
import { TruckProfile } from '../types/index.js';

interface TruckState {
  trucks: TruckProfile[];
  selectedTruck: TruckProfile | null;
  loading: boolean;

  setTrucks: (trucks: TruckProfile[]) => void;
  selectTruck: (truck: TruckProfile) => void;
  addTruck: (truck: TruckProfile) => void;
  removeTruck: (truckId: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useTruckStore = create<TruckState>((set) => ({
  trucks: [],
  selectedTruck: null,
  loading: false,

  setTrucks: (trucks) => set({ trucks }),
  selectTruck: (truck) => set({ selectedTruck: truck }),
  addTruck: (truck) =>
    set((state) => ({ trucks: [...state.trucks, truck] })),
  removeTruck: (truckId) =>
    set((state) => ({
      trucks: state.trucks.filter((t) => t._id !== truckId),
      selectedTruck:
        state.selectedTruck?._id === truckId ? null : state.selectedTruck,
    })),
  setLoading: (loading) => set({ loading }),
}));
