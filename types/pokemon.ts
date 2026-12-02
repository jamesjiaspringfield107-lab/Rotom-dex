// Blueprint for the clean Pokemon object used in the UI cards
//Acts as a condition to make sure that the data is in the correct format before rendering it in the UI
export interface PokemonData {
  id: number;
  name: string;
  imageUrl: string;
  types: string[];
}

export interface AbilityItem {
  name: string;
  isHidden: boolean;
}

export interface PokemonBaseInfo {
  height: string;
  weight: string;
  generation: string;
  category: string;
}

export interface StatItem {
  name: string;
  baseStat: number;
}

export interface EvolutionStage {
  id: number;
  name: string;
  imageUrl: string;
  triggerText: string;
}

export interface MoveItem {
  name: string;
  level: number;
}
