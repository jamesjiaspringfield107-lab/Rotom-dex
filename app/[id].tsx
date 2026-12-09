import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Replace these imports with your actual API helper, types, storage, and expo-audio setup
// import { getPokemonDetailById } from "../services/pokemonApi";
// import { PokemonDetail } from "../types/pokemon";

export default function PokemonDetailScreen() {
  // 1. Read the dynamic route parameter (e.g., "1" for Bulbasaur)
  const { id } = useLocalSearchParams<{ id: string }>();

  // 2. Screen state for the loaded Pokemon and favorite status
  const [pokemon, setPokemon] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // 3. Load Pokemon details whenever `id` changes
  useEffect(() => {
    async function loadScreenData() {
      if (!id) return;

      setLoading(true);
      try {
        // Step A: Fetch Pokemon details (name, id, cry, description, overview, stats, evolutions)
        // const data = await getPokemonDetailById(id);
        // setPokemon(data);
        // Step B: Check if this Pokemon is saved in favorites
        // const saved = await isPokemonFavorited(id);
        // setIsFavorite(saved);
      } finally {
        setLoading(false);
      }
    }

    loadScreenData();
  }, [id]);

  // 4. Toggle favorite state and persist it
  async function handleToggleFavorite() {
    const nextValue = !isFavorite;
    setIsFavorite(nextValue);

    // Save or remove `id` from your favorite storage here
    // await setPokemonFavorite(id, nextValue);
  }

  // 5. Play Pokemon cry using expo-audio
  async function handlePlayCry() {
    if (!pokemon?.cryUrl) return;

    // Load and play `pokemon.cryUrl` with your expo-audio player helper
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Loading Pokémon...</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.centered}>
        <Text>Pokémon not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* SECTION 1: Header (Name, ID, Favorite, Cry) */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.idText}>
            #{String(pokemon.id).padStart(3, "0")}
          </Text>
          <Text style={styles.nameText}>{pokemon.name}</Text>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handlePlayCry}>
            <Text style={styles.actionText}>Cry</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleToggleFavorite}
          >
            <Text style={styles.actionText}>
              {isFavorite ? "Favorited" : "Favorite"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SECTION 2: Description */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.bodyText}>{pokemon.description}</Text>
      </View>

      {/* SECTION 3: Overview (4 Square Boxes) */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewBox}>
            <Text style={styles.boxLabel}>Type</Text>
            <Text style={styles.boxValue}>{pokemon.types?.join(", ")}</Text>
          </View>

          <View style={styles.overviewBox}>
            <Text style={styles.boxLabel}>Height</Text>
            <Text style={styles.boxValue}>{pokemon.height}</Text>
          </View>

          <View style={styles.overviewBox}>
            <Text style={styles.boxLabel}>Weight</Text>
            <Text style={styles.boxValue}>{pokemon.weight}</Text>
          </View>

          <View style={styles.overviewBox}>
            <Text style={styles.boxLabel}>Abilities</Text>
            <Text style={styles.boxValue}>{pokemon.abilities?.join(", ")}</Text>
          </View>
        </View>
      </View>

      {/* SECTION 4: Base Stats */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Base Stats</Text>
        {pokemon.stats?.map((stat: { name: string; value: number }) => (
          <View key={stat.name} style={styles.statRow}>
            <Text style={styles.statName}>{stat.name}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>

      {/* SECTION 5: Evolution */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Evolution</Text>
        <View style={styles.evolutionRow}>
          {pokemon.evolutions?.map(
            (evo: { id: string | number; name: string }) => (
              <View key={evo.id} style={styles.evolutionItem}>
                <Text style={styles.boxValue}>{evo.name}</Text>
              </View>
            ),
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  idText: {
    fontSize: 13,
    fontWeight: "600",
  },
  nameText: {
    fontSize: 24,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  card: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  overviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  overviewBox: {
    width: "48%",
    aspectRatio: 1.2,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    justifyContent: "center",
    gap: 4,
  },
  boxLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  boxValue: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  statName: {
    fontSize: 13,
    textTransform: "capitalize",
  },
  statValue: {
    fontSize: 13,
    fontWeight: "700",
  },
  evolutionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  evolutionItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
});
