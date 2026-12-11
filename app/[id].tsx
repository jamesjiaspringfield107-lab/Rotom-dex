import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer } from "expo-audio";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getPokemonAbilities,
  getPokemonBaseInfo,
  getPokemonCryUrl,
  getPokemonEvolutionChain,
  getPokemonGlobalDescription,
  getPokemonStats,
} from "../service/pokemonAPI";
import { getSettings } from "../service/settingsStorage";
import {
  getCollection,
  getFavorites,
  SavedPokemonItem,
  toggleCollectionPokemon,
  toggleFavoritePokemon,
} from "../service/storage";
import { styles } from "../styles/pokemonDetail.styles";
import {
  AbilityItem,
  EvolutionStage,
  PokemonBaseInfo,
  StatItem,
} from "../types/pokemon";

// Local shape holding only what the 5 single-screen sections need
interface PokemonDetailData {
  id: number;
  name: string;
  imageUrl: string;
  types: string[];
  cryUrl: string | null;
  description: string;
  baseInfo: PokemonBaseInfo;
  abilities: AbilityItem[];
  stats: StatItem[];
  evolutions: EvolutionStage[];
}

// Helper to map PokeAPI stat keys into short labels and bar colors
function getStatDisplay(statName: string): { label: string; color: string } {
  switch (statName) {
    case "hp":
      return { label: "HP", color: "#34c759" };
    case "attack":
      return { label: "ATK", color: "#ff3b30" };
    case "defense":
      return { label: "DEF", color: "#ff9500" };
    case "special-attack":
      return { label: "SP.ATK", color: "#af52de" };
    case "special-defense":
      return { label: "SP.DEF", color: "#5ac8fa" };
    case "speed":
      return { label: "SPEED", color: "#ff2d55" };
    default:
      return { label: statName.toUpperCase(), color: "#007aff" };
  }
}

export default function PokemonDetailScreen() {
  // 1. Read the dynamic route parameter (e.g., "1" for Bulbasaur)
  const { id } = useLocalSearchParams<{ id: string }>();

  // 2. Screen state for loaded Pokemon details, Collection, Favorite, and loading state
  const [pokemon, setPokemon] = useState<PokemonDetailData | null>(null);
  const [isInCollection, setIsInCollection] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // 3. Initialize expo-audio player with the Pokemon's cry URL
  const cryPlayer = useAudioPlayer(
    pokemon?.cryUrl ? { uri: pokemon.cryUrl } : null,
  );

  // 4. Load Pokemon details and saved Collection/Favorite status whenever `id` changes
  useEffect(() => {
    async function loadScreenData() {
      if (!id) return;

      setLoading(true);
      try {
        // Step A: Fetch core name & types from PokeAPI for the requested id
        const pokemonRes = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${id}`,
        );
        if (!pokemonRes.ok) {
          setPokemon(null);
          return;
        }
        const basicDetails: any = await pokemonRes.json();
        const pokemonId = Number(basicDetails.id);
        const artworkUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;

        // Step B: Fetch description, base info, abilities, stats, cry URL, and evolution chain
        const [description, baseInfo, abilities, stats, cryUrl, evolutions] =
          await Promise.all([
            getPokemonGlobalDescription(id),
            getPokemonBaseInfo(id),
            getPokemonAbilities(id),
            getPokemonStats(id),
            getPokemonCryUrl(id),
            getPokemonEvolutionChain(id),
          ]);

        // Step C: Combine fetched data into one object and store in state
        setPokemon({
          id: pokemonId,
          name: String(basicDetails.name),
          imageUrl: artworkUrl,
          types: (basicDetails.types ?? []).map((t: any) =>
            String(t.type.name),
          ),
          cryUrl,
          description,
          baseInfo,
          abilities,
          stats,
          evolutions,
        });

        // Step D: Check if this Pokemon is already saved in Collection or Favorites
        const [savedCollection, savedFavorites] = await Promise.all([
          getCollection(),
          getFavorites(),
        ]);

        setIsInCollection(
          savedCollection.some((item) => item.id === pokemonId),
        );
        setIsFavorite(savedFavorites.some((item) => item.id === pokemonId));
      } catch (error) {
        console.error("Failed to load Pokémon detail:", error);
        setPokemon(null);
      } finally {
        setLoading(false);
      }
    }

    loadScreenData();
  }, [id]);

  // 5. Toggle Collection status via storage.ts helper
  async function handleToggleCollection() {
    if (!pokemon) return;

    // Step A: Build SavedPokemonItem payload matching storage.ts
    const savedItem: SavedPokemonItem = {
      id: pokemon.id,
      name: pokemon.name,
      imageUrl: pokemon.imageUrl,
    };

    // Step B: Toggle in AsyncStorage (@rotom_dex_collection) and sync button state
    const nowCollected = await toggleCollectionPokemon(savedItem);
    setIsInCollection(nowCollected);
  }

  // 6. Toggle Favorite status via storage.ts helper
  async function handleToggleFavorite() {
    if (!pokemon) return;

    // Step A: Build SavedPokemonItem payload matching storage.ts
    const savedItem: SavedPokemonItem = {
      id: pokemon.id,
      name: pokemon.name,
      imageUrl: pokemon.imageUrl,
    };

    // Step B: Toggle in AsyncStorage (@rotom_dex_favorites) and sync button state
    const nowFavorited = await toggleFavoritePokemon(savedItem);
    setIsFavorite(nowFavorited);
  }

  // 7. Replay Pokemon cry from the start using expo-audio
  function handlePlayCry() {
    if (!pokemon?.cryUrl || !cryPlayer) return;

    cryPlayer.seekTo(0);
    cryPlayer.play();
  }

  // 8. Auto-play Pokemon cry when loaded if Enable Auto-Cry is enabled in Settings
  useEffect(() => {
    if (!pokemon?.cryUrl || !cryPlayer) return;

    let isActive = true;
    getSettings().then((loaded) => {
      if (isActive && loaded.criesEnabled) {
        cryPlayer.seekTo(0);
        cryPlayer.play();
      }
    });

    return () => {
      isActive = false;
    };
  }, [pokemon?.cryUrl, cryPlayer]);

  if (loading) {
    return (
      <View style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" />
          <Text style={styles.emptyText}>Loading Pokémon...</Text>
        </View>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={styles.emptyText}>Pokémon not found.</Text>
        </View>
      </View>
    );
  }

  // Compute total base stats once for display
  const totalStats = pokemon.stats.reduce(
    (sum, item) => sum + item.baseStat,
    0,
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* SECTION 1: Hero Header (ID Badge, Artwork, Name, Collection, Favorite, Cry) */}
      <View style={styles.heroCard}>
        <Text style={styles.dexBadge}>
          #{String(pokemon.id).padStart(3, "0")}
        </Text>

        <Image
          source={{ uri: pokemon.imageUrl }}
          style={styles.PokemonImg}
          resizeMode="contain"
        />

        <Text style={styles.PokemonName}>{pokemon.name}</Text>

        <View style={styles.IconRow}>
          {/* Collection Button: Filled amber bookmark when saved, outline when unsaved */}
          <TouchableOpacity
            style={[
              styles.actionBtn,
              isInCollection && {
                backgroundColor: "#fff8eb",
                borderColor: "#e88903",
              },
            ]}
            onPress={handleToggleCollection}
          >
            <Ionicons
              name={isInCollection ? "bookmark" : "bookmark-outline"}
              size={16}
              color={isInCollection ? "#e88903" : "#636366"}
            />
            <Text
              style={[
                styles.actionLabel,
                isInCollection && { color: "#e88903" },
              ]}
            >
              {isInCollection ? "Collected" : "Collection"}
            </Text>
          </TouchableOpacity>

          {/* Favorite Button: Filled red heart when saved, outline when unsaved */}
          <TouchableOpacity
            style={[
              styles.actionBtn,
              isFavorite && {
                backgroundColor: "#fff5f5",
                borderColor: "#ff3b30",
              },
            ]}
            onPress={handleToggleFavorite}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={16}
              color={isFavorite ? "#ff3b30" : "#636366"}
            />
            <Text
              style={[styles.actionLabel, isFavorite && { color: "#ff3b30" }]}
            >
              {isFavorite ? "Favorited" : "Favorite"}
            </Text>
          </TouchableOpacity>

          {/* Cry Button */}
          <TouchableOpacity style={styles.actionBtn} onPress={handlePlayCry}>
            <Ionicons name="volume-high-outline" size={16} color="#1c1c1e" />
            <Text style={styles.actionLabel}>Cry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SECTION 2: Description */}
      <View style={styles.innerBox}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.descriptionText}>{pokemon.description}</Text>
      </View>

      {/* SECTION 3: Overview (4 Square Boxes) */}
      <View style={styles.innerBox}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.gridContainer}>
          <View style={styles.gridRow}>
            <View style={styles.miniInfoBox}>
              <Text style={styles.infoLabel}>Types</Text>
              <Text style={styles.infoValue}>{pokemon.types.join(", ")}</Text>
            </View>

            <View style={styles.miniInfoBox}>
              <Text style={styles.infoLabel}>Height</Text>
              <Text style={styles.infoValue}>{pokemon.baseInfo.height}</Text>
            </View>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.miniInfoBox}>
              <Text style={styles.infoLabel}>Weight</Text>
              <Text style={styles.infoValue}>{pokemon.baseInfo.weight}</Text>
            </View>

            <View style={styles.miniInfoBox}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{pokemon.baseInfo.category}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* SECTION 4: Base Stats */}
      <View style={styles.innerBox}>
        <Text style={styles.sectionTitle}>Base Stats</Text>
        {pokemon.stats.map((stat) => {
          const display = getStatDisplay(stat.name);
          const widthPercent = Math.min(
            100,
            Math.max(0, (stat.baseStat / 255) * 100),
          );

          return (
            <View key={stat.name} style={styles.statRow}>
              <Text style={styles.statLabel}>{display.label}</Text>
              <Text style={styles.statValue}>{stat.baseStat}</Text>
              <View style={styles.statBarTrack}>
                <View
                  style={[
                    styles.statBarFill,
                    {
                      width: `${widthPercent}%`,
                      backgroundColor: display.color,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
        <Text style={styles.totalText}>Total: {totalStats}</Text>
      </View>

      {/* SECTION 5: Evolution */}
      <View style={styles.innerBox}>
        <Text style={styles.sectionTitle}>Evolution</Text>
        {pokemon.evolutions.length === 0 ? (
          <Text style={styles.emptyText}>No evolution data available.</Text>
        ) : (
          <View style={styles.evoList}>
            {pokemon.evolutions.map((evo) => {
              const isCurrent = evo.id === pokemon.id;

              return (
                <View
                  key={evo.id}
                  style={[styles.evoCard, isCurrent && styles.currentEvoCard]}
                >
                  <Image
                    source={{ uri: evo.imageUrl }}
                    style={styles.evoImg}
                    resizeMode="contain"
                  />
                  <View style={styles.evoInfo}>
                    <View style={styles.evoTopRow}>
                      <Text style={styles.evoNumber}>
                        #{String(evo.id).padStart(3, "0")}
                      </Text>
                      {isCurrent && (
                        <Text style={styles.currentBadge}>Current</Text>
                      )}
                    </View>
                    <Text style={styles.evoName}>{evo.name}</Text>
                    <Text style={styles.evoTrigger}>{evo.triggerText}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
