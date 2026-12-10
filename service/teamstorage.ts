import AsyncStorage from "@react-native-async-storage/async-storage";
import { SavedPokemonItem } from "./storage";

const TEAM_KEY = "@rotom_dex_team";
const TEAM_NAME_KEY = "@rotom_dex_team_name";

export const MAX_TEAM_SLOTS = 6;
export type TeamSlots = (SavedPokemonItem | null)[];

const createEmptyTeam = (): TeamSlots => Array(MAX_TEAM_SLOTS).fill(null);

export const getTeam = async (): Promise<TeamSlots> => {
  try {
    const raw = await AsyncStorage.getItem(TEAM_KEY);
    if (!raw) return createEmptyTeam();
    const parsed = JSON.parse(raw) as TeamSlots;
    return Array.from({ length: MAX_TEAM_SLOTS }, (_, i) => parsed[i] ?? null);
  } catch (error) {
    console.error("Error reading team:", error);
    return createEmptyTeam();
  }
};

export const setPokemonInTeamSlot = async (
  slotIndex: number,
  pokemon: SavedPokemonItem,
): Promise<{
  success: boolean;
  reason?: "DUPLICATE" | "INVALID_SLOT" | "ERROR";
  team: TeamSlots;
}> => {
  try {
    const team = await getTeam();
    if (slotIndex < 0 || slotIndex >= MAX_TEAM_SLOTS) {
      return { success: false, reason: "INVALID_SLOT", team };
    }

    const existingIndex = team.findIndex((item) => item?.id === pokemon.id);
    if (existingIndex !== -1 && existingIndex !== slotIndex) {
      return { success: false, reason: "DUPLICATE", team };
    }

    const updatedTeam = [...team];
    updatedTeam[slotIndex] = pokemon;
    await AsyncStorage.setItem(TEAM_KEY, JSON.stringify(updatedTeam));
    return { success: true, team: updatedTeam };
  } catch (error) {
    console.error("Error setting team slot:", error);
    return { success: false, reason: "ERROR", team: createEmptyTeam() };
  }
};

export const addPokemonToFirstOpenSlot = async (
  pokemon: SavedPokemonItem,
): Promise<{
  success: boolean;
  reason?: "FULL" | "DUPLICATE" | "ERROR";
  team: TeamSlots;
}> => {
  try {
    const team = await getTeam();
    if (team.some((item) => item?.id === pokemon.id)) {
      return { success: false, reason: "DUPLICATE", team };
    }

    const openIndex = team.findIndex((item) => item === null);
    if (openIndex === -1) {
      return { success: false, reason: "FULL", team };
    }

    const updatedTeam = [...team];
    updatedTeam[openIndex] = pokemon;
    await AsyncStorage.setItem(TEAM_KEY, JSON.stringify(updatedTeam));
    return { success: true, team: updatedTeam };
  } catch (error) {
    console.error("Error adding Pokemon to team:", error);
    return { success: false, reason: "ERROR", team: createEmptyTeam() };
  }
};

export const removePokemonFromTeamSlot = async (
  slotIndex: number,
): Promise<TeamSlots> => {
  try {
    const team = await getTeam();
    const updatedTeam = [...team];
    if (slotIndex >= 0 && slotIndex < MAX_TEAM_SLOTS) {
      updatedTeam[slotIndex] = null;
    }
    await AsyncStorage.setItem(TEAM_KEY, JSON.stringify(updatedTeam));
    return updatedTeam;
  } catch (error) {
    console.error("Error removing team slot:", error);
    return createEmptyTeam();
  }
};

export const getTeamName = async (): Promise<string> => {
  try {
    const name = await AsyncStorage.getItem(TEAM_NAME_KEY);
    return name || "My Team";
  } catch (error) {
    console.error("Error reading team name:", error);
    return "My Team";
  }
};

export const saveTeamName = async (name: string): Promise<string> => {
  const trimmed = name.trim() || "My Team";
  try {
    await AsyncStorage.setItem(TEAM_NAME_KEY, trimmed);
    return trimmed;
  } catch (error) {
    console.error("Error saving team name:", error);
    return "My Team";
  }
};
