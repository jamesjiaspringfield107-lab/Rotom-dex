import AsyncStorage from "@react-native-async-storage/async-storage";

// Data structure saved for each favorited or collected Pokémon
export interface SavedPokemonItem {
  id: number;
  name: string;
  imageUrl: string;
}

// AsyncStorage keys for Favorites and Collection
const FAVORITES_KEY = "@rotom_dex_favorites";
const COLLECTION_KEY = "@rotom_dex_collection";

// ==========================================
// Favorites Helpers
// ==========================================

// Reads and parses the saved favorites array from AsyncStorage
export const getFavorites = async (): Promise<SavedPokemonItem[]> => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as SavedPokemonItem[];
  } catch (error) {
    console.error("Error reading favorites:", error);
    return [];
  }
};

// Returns true if the given Pokémon ID is currently favorited
export const isPokemonFavorited = async (id: number): Promise<boolean> => {
  const list = await getFavorites();
  return list.some((item) => item.id === id);
};

// Adds or removes a Pokémon in favorites, sorts by ID, and persists to AsyncStorage
export const toggleFavoritePokemon = async (
  pokemon: SavedPokemonItem,
): Promise<boolean> => {
  try {
    const currentList = await getFavorites();
    const exists = currentList.some((item) => item.id === pokemon.id);

    let updatedList: SavedPokemonItem[];
    let isNowFavorited: boolean;

    if (exists) {
      updatedList = currentList.filter((item) => item.id !== pokemon.id);
      isNowFavorited = false;
    } else {
      updatedList = [...currentList, pokemon];
      updatedList.sort((a, b) => a.id - b.id);
      isNowFavorited = true;
    }

    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedList));
    return isNowFavorited;
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return false;
  }
};

// ==========================================
// Collection Helpers
// ==========================================

// Reads and parses the saved collection array from AsyncStorage
export const getCollection = async (): Promise<SavedPokemonItem[]> => {
  try {
    const raw = await AsyncStorage.getItem(COLLECTION_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as SavedPokemonItem[];
  } catch (error) {
    console.error("Error reading collection:", error);
    return [];
  }
};

// Returns true if the given Pokémon ID is currently in the collection
export const isPokemonInCollection = async (id: number): Promise<boolean> => {
  const list = await getCollection();
  return list.some((item) => item.id === id);
};

// Adds or removes a Pokémon in collection, sorts by ID, and persists to AsyncStorage
export const toggleCollectionPokemon = async (
  pokemon: SavedPokemonItem,
): Promise<boolean> => {
  try {
    const currentList = await getCollection();
    const exists = currentList.some((item) => item.id === pokemon.id);

    let updatedList: SavedPokemonItem[];
    let isNowCollected: boolean;

    if (exists) {
      updatedList = currentList.filter((item) => item.id !== pokemon.id);
      isNowCollected = false;
    } else {
      updatedList = [...currentList, pokemon];
      updatedList.sort((a, b) => a.id - b.id);
      isNowCollected = true;
    }

    await AsyncStorage.setItem(COLLECTION_KEY, JSON.stringify(updatedList));
    return isNowCollected;
  } catch (error) {
    console.error("Error toggling collection:", error);
    return false;
  }
};
