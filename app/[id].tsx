import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer } from "expo-audio";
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
  getPokemonCryUrl,
  getPokemonGlobalDescription,
  getPokemonStats,
} from "../service/pokemonAPI";
import { AbilityItem, PokemonBaseInfo, StatItem } from "../types/pokemon";

type DetailTab = "overview" | "evolution" | "moves";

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
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  /* [CRY STATE & AUDIO PLAYER]
   * Function: Holds the Pokémon's cry audio URL and creates a managed audio player hook.
   * Why added: Enables real cry audio playback while letting expo-audio clean up resources on unmount.
   */
  const [cryUrl, setCryUrl] = useState<string | null>(null);
  const player = useAudioPlayer(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) {
        setLoadingAbilities(false);
        setLoadingDescription(false);
        setLoadingBaseInfo(false);
        setLoadingStats(false);
        setCryUrl(null);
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

      setLoadingStats(true);
      const statResult = await getPokemonStats(id);
      setStats(statResult);
      setLoadingStats(false);

      /* [FETCH CRY IN EFFECT]
       * Function: Loads the cry audio URL for the selected Pokémon id.
       * Why added: Keeps the cry ready whenever the user taps the Cry button.
       */
      const cryResult = await getPokemonCryUrl(id);
      setCryUrl(cryResult);
    };

    fetchDetails();
  }, [id]);

  const wipAlrt = (Actionname: string) => {
    Alert.alert(
      `The ${Actionname} is WIP`,
      `This ${Actionname} is still in development`,
    );
  };

  /* [PLAY CRY HANDLER]
   * Function: Loads cryUrl into the audio player, rewinds to 0s, and starts playback.
   * Why added: Replaces the WIP Cry alert with actual sound and supports replaying on repeated taps.
   */
  const handlePlayCry = async () => {
    if (!cryUrl) {
      Alert.alert("Cry Unavailable", "No cry audio found for this Pokémon.");
      return;
    }

    try {
      player.replace({ uri: cryUrl });
      await player.seekTo(0);
      player.play();
    } catch (error) {
      console.error("Error playing Pokémon cry:", error);
      Alert.alert("Playback Error", "Could not play Pokémon cry right now.");
    }
  };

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
      {/* Hero Header Card (Brief Info) */}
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

          <TouchableOpacity style={styles.actionBtn} onPress={handlePlayCry}>
            <Ionicons name="volume-high-outline" size={18} color="#3a3a3c" />
            <Text style={styles.actionLabel}>Cry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Outer Unified Tab Box */}
      <View style={styles.tabContainerCard}>
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              styles.tabDivider,
              activeTab === "overview" && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab("overview")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "overview" && styles.activeTabText,
              ]}
            >
              Overview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              styles.tabDivider,
              activeTab === "evolution" && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab("evolution")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "evolution" && styles.activeTabText,
              ]}
            >
              Evolution
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "moves" && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab("moves")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "moves" && styles.activeTabText,
              ]}
            >
              Move List
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabBody}>
          {activeTab === "overview" ? (
            <View style={styles.innerBoxGroup}>
              {/* Inner Box 1: Pokédex Entry */}
              <View style={styles.innerBox}>
                <Text style={styles.sectionTitle}>Pokédex Entry</Text>
                {loadingDescription ? (
                  <ActivityIndicator size="small" color="#ff3b30" />
                ) : (
                  <Text style={styles.descriptionText}>{description}</Text>
                )}
              </View>

              {/* Inner Box 2: Base Info (2x2 Mini-Boxes Inside) */}
              <View style={styles.innerBox}>
                <Text style={styles.sectionTitle}>Base Info</Text>
                {loadingBaseInfo ? (
                  <ActivityIndicator size="small" color="#ff3b30" />
                ) : baseInfo ? (
                  <View style={styles.gridContainer}>
                    <View style={styles.gridRow}>
                      <View style={styles.miniInfoBox}>
                        <Text style={styles.infoLabel}>Height</Text>
                        <Text style={styles.infoValue}>{baseInfo.height}</Text>
                      </View>

                      <View style={styles.miniInfoBox}>
                        <Text style={styles.infoLabel}>Weight</Text>
                        <Text style={styles.infoValue}>{baseInfo.weight}</Text>
                      </View>
                    </View>

                    <View style={styles.gridRow}>
                      <View style={styles.miniInfoBox}>
                        <Text style={styles.infoLabel}>Introduced</Text>
                        <Text style={styles.infoValue}>
                          {baseInfo.generation}
                        </Text>
                      </View>

                      <View style={styles.miniInfoBox}>
                        <Text style={styles.infoLabel}>Category</Text>
                        <Text style={styles.infoValue}>
                          {baseInfo.category}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.emptyText}>No base info available.</Text>
                )}
              </View>

              {/* Inner Box 3: Abilities */}
              <View style={styles.innerBox}>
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
                  <Text style={styles.emptyText}>
                    No ability data available.
                  </Text>
                )}
              </View>

              {/* Inner Box 4: Base Stats */}
              <View style={styles.innerBox}>
                <Text style={styles.sectionTitle}>Base Stats</Text>
                {loadingStats ? (
                  <ActivityIndicator size="small" color="#ff3b30" />
                ) : stats.length > 0 ? (
                  <View>
                    {stats.map((stat) => {
                      const rawPercent = Math.round(
                        (stat.baseStat / 255) * 100,
                      );
                      const barPercent = rawPercent > 100 ? 100 : rawPercent;
                      const barColor =
                        stat.baseStat >= 80 ? "#34c759" : "#ff9500";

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
            </View>
          ) : (
            <View style={styles.innerBox}>
              <Text style={styles.sectionTitle}>
                {activeTab === "evolution" ? "Evolution" : "Move List"}
              </Text>
              <Text style={styles.wipPlaceholderText}>
                Placeholder still in WIP
              </Text>
            </View>
          )}
        </View>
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
  tabContainerCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#d1d1d6",
    overflow: "hidden",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#f2f2f7",
    borderBottomWidth: 1.5,
    borderBottomColor: "#d1d1d6",
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  tabDivider: {
    borderRightWidth: 1,
    borderRightColor: "#d1d1d6",
  },
  activeTabButton: {
    backgroundColor: "#ffffff",
    borderBottomColor: "#ff3b30",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#636366",
  },
  activeTabText: {
    color: "#ff3b30",
    fontWeight: "bold",
  },
  tabBody: {
    padding: 12,
    backgroundColor: "#ffffff",
  },
  innerBoxGroup: {
    gap: 12,
  },
  innerBox: {
    width: "100%",
    backgroundColor: "#f9f9fb",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  wipPlaceholderText: {
    fontSize: 14,
    color: "#636366",
    fontStyle: "italic",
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
    gap: 8,
  },
  gridRow: {
    flexDirection: "row",
    gap: 8,
  },
  miniInfoBox: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 10,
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
    backgroundColor: "#ffffff",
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
