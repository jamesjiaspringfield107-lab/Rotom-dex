import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getPokemonAbilities,
  getPokemonBaseInfo,
  getPokemonGlobalDescription,
  getPokemonStats,
} from "../service/pokemonAPI";
import { AbilityItem, PokemonBaseInfo, StatItem } from "../types/pokemon";

/* [STAT LABEL FORMATTER]
 * Function: Converts PokéAPI stat names (like "special-attack") into short labels ("SP. ATK").
 * Why added: Keeps stat labels compact and consistent so every row aligns cleanly next to its bar.
 */
const formatStatLabel = (statName: string): string => {
  if (statName === "hp") {
    return "HP";
  } else if (statName === "attack") {
    return "ATK";
  } else if (statName === "defense") {
    return "DEF";
  } else if (statName === "special-attack") {
    return "SP. ATK";
  } else if (statName === "special-defense") {
    return "SP. DEF";
  } else if (statName === "speed") {
    return "SPD";
  }
  return statName.toUpperCase();
};

export default function PokemonDetailWIPScreen() {
  const { id, name, imageUrl } = useLocalSearchParams<{
    id: string;
    name: string;
    imageUrl?: string;
  }>();

  const [abilities, setAbilities] = useState<AbilityItem[]>([]);
  const [loadingAbilities, setLoadingAbilities] = useState<boolean>(true);
  const [description, setDescription] = useState<string>("");
  const [loadingDescription, setLoadingDescription] = useState<boolean>(true);
  const [baseInfo, setBaseInfo] = useState<PokemonBaseInfo | null>(null);
  const [loadingBaseInfo, setLoadingBaseInfo] = useState<boolean>(true);

  /* [STATS STATE]
   * Function: Tracks the fetched stats list and loading spinner state for the Base Stats card.
   * Why added: Lets the screen show a loading indicator while stats are fetched and re-render once ready.
   */
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) {
        setLoadingAbilities(false);
        setLoadingDescription(false);
        setLoadingBaseInfo(false);
        setLoadingStats(false);
        return;
      }

      setLoadingAbilities(true);
      const abilityResult = await getPokemonAbilities(id);
      setAbilities(abilityResult);
      setLoadingAbilities(false);

      setLoadingDescription(true);
      const descriptionResult = await getPokemonGlobalDescription(id);
      setDescription(descriptionResult);
      setLoadingDescription(false);

      setLoadingBaseInfo(true);
      const baseInfoResult = await getPokemonBaseInfo(id);
      setBaseInfo(baseInfoResult);
      setLoadingBaseInfo(false);

      /* [FETCH STATS IN EFFECT]
       * Function: Loads stats for the current Pokémon id right after base info finishes.
       * Why added: Ensures switching to another Pokémon updates its base stats cleanly.
       */
      setLoadingStats(true);
      const statResult = await getPokemonStats(id);
      setStats(statResult);
      setLoadingStats(false);
    };

    fetchDetails();
  }, [id]);

  const wipAlrt = (Actionname: string) => {
    Alert.alert(
      `The ${Actionname} is WIP`,
      `This ${Actionname} is still in development`,
    );
  };

  /* [TOTAL STATS SUM]
   * Function: Loops through stats and adds up every baseStat into totalStats.
   * Why added: Displays the combined Base Stat Total (BST) at the bottom of the Base Stats card.
   */
  let totalStats = 0;
  for (let i = 0; i < stats.length; i++) {
    totalStats = totalStats + stats[i].baseStat;
  }

  const formattedNumber = id ? `#${id.toString().padStart(3, "0")}` : "#???";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Header Card */}
      <View style={styles.heroCard}>
        <Text style={styles.dexBadge}>{formattedNumber}</Text>

        <Image
          style={styles.PokemonImg}
          source={
            imageUrl
              ? { uri: imageUrl }
              : require("../assets/images/Rotom_Error_WIP.jpg")
          }
        />

        {name ? (
          <Text style={styles.PokemonName}>{name}</Text>
        ) : (
          <Text style={styles.PokemonName}>Unknown Pokemon</Text>
        )}

        <View style={styles.IconRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => wipAlrt("Favorite")}
          >
            <Ionicons name="heart-outline" size={18} color="#ff3b30" />
            <Text style={styles.actionLabel}>Favorite</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => wipAlrt("Collection")}
          >
            <Ionicons name="albums-outline" size={18} color="#e88903" />
            <Text style={styles.actionLabel}>Collection</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => wipAlrt("Pokemon Cry")}
          >
            <Ionicons name="volume-high-outline" size={18} color="#3a3a3c" />
            <Text style={styles.actionLabel}>Cry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pokédex Entry Card */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Pokédex Entry</Text>
        {loadingDescription ? (
          <ActivityIndicator size="small" color="#ff3b30" />
        ) : (
          <Text style={styles.descriptionText}>{description}</Text>
        )}
      </View>

      {/* Base Info 2x2 Grid Card */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Base Info</Text>
        {loadingBaseInfo ? (
          <ActivityIndicator size="small" color="#ff3b30" />
        ) : baseInfo ? (
          <View style={styles.gridContainer}>
            {/* Row 1: Box 1 (Height) & Box 2 (Weight) */}
            <View style={styles.gridRow}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Height</Text>
                <Text style={styles.infoValue}>{baseInfo.height}</Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Weight</Text>
                <Text style={styles.infoValue}>{baseInfo.weight}</Text>
              </View>
            </View>

            {/* Row 2: Box 3 (Introduced) & Box 4 (Category) */}
            <View style={styles.gridRow}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Introduced</Text>
                <Text style={styles.infoValue}>{baseInfo.generation}</Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Category</Text>
                <Text style={styles.infoValue}>{baseInfo.category}</Text>
              </View>
            </View>
          </View>
        ) : (
          <Text style={styles.emptyText}>No base info available.</Text>
        )}
      </View>

      {/* Abilities Card */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Abilities</Text>
        {loadingAbilities ? (
          <ActivityIndicator size="small" color="#ff3b30" />
        ) : abilities.length > 0 ? (
          <View style={styles.abilitiesWrap}>
            {abilities.map((ability) => (
              <View
                key={`${ability.name}-${ability.isHidden ? "hidden" : "standard"}`}
                style={[
                  styles.abilityBadge,
                  ability.isHidden && styles.hiddenAbilityBadge,
                ]}
              >
                <Text style={styles.abilityText}>{ability.name}</Text>
                {ability.isHidden && (
                  <Text style={styles.hiddenBadgeText}>Hidden</Text>
                )}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No ability data available.</Text>
        )}
      </View>

      {/* [BASE STATS CARD UI]
       * Function: Renders each stat row with label, number, percentage bar, and total sum.
       * Why added: Gives users a visual comparison of a Pokémon's strengths and overall stat total.
       */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Base Stats</Text>
        {loadingStats ? (
          <ActivityIndicator size="small" color="#ff3b30" />
        ) : stats.length > 0 ? (
          <View>
            {stats.map((stat) => {
              const rawPercent = Math.round((stat.baseStat / 255) * 100);
              const barPercent = rawPercent > 100 ? 100 : rawPercent;
              const barColor = stat.baseStat >= 80 ? "#34c759" : "#ff9500";

              return (
                <View key={stat.name} style={styles.statRow}>
                  <Text style={styles.statLabel}>
                    {formatStatLabel(stat.name)}
                  </Text>
                  <Text style={styles.statValue}>{stat.baseStat}</Text>
                  <View style={styles.statBarTrack}>
                    <View
                      style={[
                        styles.statBarFill,
                        {
                          width: `${barPercent}%`,
                          backgroundColor: barColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
            <Text style={styles.totalText}>Total: {totalStats}</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>No stat data available.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f8",
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  heroCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  dexBadge: {
    alignSelf: "flex-end",
    fontSize: 13,
    fontWeight: "bold",
    color: "#3a3a3c",
    backgroundColor: "#ececef",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  PokemonImg: {
    height: 150,
    width: 150,
    marginTop: 6,
  },
  PokemonName: {
    fontSize: 24,
    fontWeight: "bold",
    textTransform: "capitalize",
    color: "#1c1c1e",
    marginTop: 10,
  },
  IconRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 16,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#f2f2f7",
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1c1c1e",
  },
  sectionCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1c1c1e",
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#333333",
  },
  gridContainer: {
    gap: 10,
  },
  gridRow: {
    flexDirection: "row",
    gap: 10,
  },
  infoBox: {
    flex: 1,
    backgroundColor: "#f2f2f7",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#636366",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1c1c1e",
  },
  abilitiesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  abilityBadge: {
    backgroundColor: "#f2f2f7",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hiddenAbilityBadge: {
    backgroundColor: "#fff3cd",
    borderColor: "#ffd966",
  },
  abilityText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    textTransform: "capitalize",
  },
  hiddenBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#8a5a00",
  },
  /* [STAT ROW STYLES]
   * Function: Styles the horizontal stat row, label width, number alignment, bar track/fill, and total text.
   * Why added: Makes stat bars readable and aligned across all six base stats.
   */
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  statLabel: {
    width: 68,
    fontSize: 12,
    fontWeight: "bold",
    color: "#3a3a3c",
  },
  statValue: {
    width: 36,
    fontSize: 13,
    fontWeight: "700",
    color: "#1c1c1e",
    textAlign: "right",
  },
  statBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: "#e5e5ea",
    borderRadius: 999,
    overflow: "hidden",
  },
  statBarFill: {
    height: "100%",
    borderRadius: 999,
  },
  totalText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "bold",
    color: "#1c1c1e",
    textAlign: "right",
  },
  emptyText: {
    fontSize: 13,
    color: "#8e8e93",
  },
});
