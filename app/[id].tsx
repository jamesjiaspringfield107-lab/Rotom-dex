import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer } from "expo-audio";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  getPokemonLevelUpMoves,
  getPokemonStats,
} from "../service/pokemonAPI";
// Favorites and Collection storage helpers
import {
  isPokemonFavorited,
  isPokemonInCollection,
  toggleCollectionPokemon,
  toggleFavoritePokemon,
} from "../service/storage";
import { styles } from "../styles/pokemonDetail.styles";
import {
  AbilityItem,
  EvolutionStage,
  MoveItem,
  PokemonBaseInfo,
  StatItem,
} from "../types/pokemon";

type DetailTab = "overview" | "evolution" | "moves";

// Formats PokéAPI stat keys into short labels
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

  // Detail screen state
  const [abilities, setAbilities] = useState<AbilityItem[]>([]);
  const [loadingAbilities, setLoadingAbilities] = useState<boolean>(true);
  const [description, setDescription] = useState<string>("");
  const [loadingDescription, setLoadingDescription] = useState<boolean>(true);
  const [baseInfo, setBaseInfo] = useState<PokemonBaseInfo | null>(null);
  const [loadingBaseInfo, setLoadingBaseInfo] = useState<boolean>(true);
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [cryUrl, setCryUrl] = useState<string | null>(null);
  const player = useAudioPlayer(null);
  const [evolutions, setEvolutions] = useState<EvolutionStage[]>([]);
  const [loadingEvolutions, setLoadingEvolutions] = useState<boolean>(true);
  const [moves, setMoves] = useState<MoveItem[]>([]);
  const [loadingMoves, setLoadingMoves] = useState<boolean>(true);

  // Tracks whether this Pokémon is saved in Favorites or Collection
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [isCollected, setIsCollected] = useState<boolean>(false);

  // Fetches detail data and saved states whenever the Pokémon ID changes
  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) {
        setLoadingAbilities(false);
        setLoadingDescription(false);
        setLoadingBaseInfo(false);
        setLoadingStats(false);
        setLoadingEvolutions(false);
        setLoadingMoves(false);
        setIsFavorited(false);
        setIsCollected(false);
        setCryUrl(null);
        return;
      }

      const numericId = Number(id);

      // Check saved Favorite and Collection statuses
      const favStatus = await isPokemonFavorited(numericId);
      const colStatus = await isPokemonInCollection(numericId);
      setIsFavorited(favStatus);
      setIsCollected(colStatus);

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

      const cryResult = await getPokemonCryUrl(id);
      setCryUrl(cryResult);

      setLoadingEvolutions(true);
      const evolutionResult = await getPokemonEvolutionChain(id);
      setEvolutions(evolutionResult);
      setLoadingEvolutions(false);

      setLoadingMoves(true);
      const moveResult = await getPokemonLevelUpMoves(id);
      setMoves(moveResult);
      setLoadingMoves(false);
    };

    fetchDetails();
  }, [id]);

  // Toggles this Pokémon in AsyncStorage favorites and updates button state
  const handleToggleFavorite = async () => {
    if (!id) {
      return;
    }

    const numericId = Number(id);
    const resolvedImage =
      imageUrl ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${numericId}.png`;

    const saved = await toggleFavoritePokemon({
      id: numericId,
      name: name || `Pokemon #${numericId}`,
      imageUrl: resolvedImage,
    });

    setIsFavorited(saved);
  };

  // Toggles this Pokémon in AsyncStorage collection and updates button state
  const handleToggleCollection = async () => {
    if (!id) {
      return;
    }

    const numericId = Number(id);
    const resolvedImage =
      imageUrl ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${numericId}.png`;

    const saved = await toggleCollectionPokemon({
      id: numericId,
      name: name || `Pokemon #${numericId}`,
      imageUrl: resolvedImage,
    });

    setIsCollected(saved);
  };

  // Plays the Pokémon cry audio using expo-audio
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

  // Navigates to another stage in the evolution chain on tap
  const handleSelectEvolution = (stage: EvolutionStage) => {
    if (String(stage.id) === String(id)) {
      return;
    }

    router.push({
      pathname: "/[id]",
      params: {
        id: String(stage.id),
        name: stage.name,
        imageUrl: stage.imageUrl,
      },
    });
  };

  // Calculates total base stats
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

        {/* Action buttons: Favorite, Collection, and Cry */}
        <View style={styles.IconRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleToggleFavorite}
          >
            <Ionicons
              name={isFavorited ? "heart" : "heart-outline"}
              size={18}
              color="#ff3b30"
            />
            <Text style={styles.actionLabel}>
              {isFavorited ? "Favorited" : "Favorite"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleToggleCollection}
          >
            <Ionicons
              name={isCollected ? "albums" : "albums-outline"}
              size={18}
              color="#e88903"
            />
            <Text style={styles.actionLabel}>
              {isCollected ? "Collected" : "Collection"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={handlePlayCry}>
            <Ionicons name="volume-high-outline" size={18} color="#3a3a3c" />
            <Text style={styles.actionLabel}>Cry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabbed Detail Section */}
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
              {/* Pokédex Entry */}
              <View style={styles.innerBox}>
                <Text style={styles.sectionTitle}>Pokédex Entry</Text>
                {loadingDescription ? (
                  <ActivityIndicator size="small" color="#ff3b30" />
                ) : (
                  <Text style={styles.descriptionText}>{description}</Text>
                )}
              </View>

              {/* Base Info */}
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

              {/* Abilities */}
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

              {/* Base Stats */}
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
          ) : activeTab === "evolution" ? (
            /* Evolution Chain Tab */
            <View style={styles.innerBox}>
              <Text style={styles.sectionTitle}>Evolution Chain</Text>
              {loadingEvolutions ? (
                <ActivityIndicator size="small" color="#ff3b30" />
              ) : evolutions.length > 1 ? (
                <View style={styles.evoList}>
                  {evolutions.map((stage) => {
                    const isCurrent = String(stage.id) === String(id);
                    const stageNumber = `#${stage.id.toString().padStart(3, "0")}`;

                    return (
                      <TouchableOpacity
                        key={stage.id}
                        style={[
                          styles.evoCard,
                          isCurrent && styles.currentEvoCard,
                        ]}
                        onPress={() => handleSelectEvolution(stage)}
                        activeOpacity={isCurrent ? 1 : 0.7}
                      >
                        <Image
                          source={{ uri: stage.imageUrl }}
                          style={styles.evoImg}
                        />

                        <View style={styles.evoInfo}>
                          <View style={styles.evoTopRow}>
                            <Text style={styles.evoNumber}>{stageNumber}</Text>
                            {isCurrent && (
                              <Text style={styles.currentBadge}>Current</Text>
                            )}
                          </View>

                          <Text style={styles.evoName}>{stage.name}</Text>
                          <Text style={styles.evoTrigger}>
                            {stage.triggerText}
                          </Text>
                        </View>

                        {!isCurrent && (
                          <Ionicons
                            name="chevron-forward"
                            size={18}
                            color="#8e8e93"
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : (
                <Text style={styles.emptyText}>
                  This Pokémon does not evolve in Generation I.
                </Text>
              )}
            </View>
          ) : (
            /* Move List Tab */
            <View style={styles.innerBox}>
              <Text style={styles.sectionTitle}>Level-Up Moves</Text>
              {loadingMoves ? (
                <ActivityIndicator size="small" color="#ff3b30" />
              ) : moves.length > 0 ? (
                <View style={styles.moveList}>
                  {moves.map((move) => (
                    <View
                      key={`${move.name}-${move.level}`}
                      style={styles.moveRowBox}
                    >
                      <Text style={styles.moveName}>{move.name}</Text>
                      <Text style={styles.moveLevelBadge}>
                        Lv. {move.level}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyText}>No move data available.</Text>
              )}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
