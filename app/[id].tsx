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
  getPokemonGlobalDescription,
} from "../service/pokemonAPI";
import { AbilityItem } from "../types/pokemon";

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

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) {
        setLoadingAbilities(false);
        setLoadingDescription(false);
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
    };

    fetchDetails();
  }, [id]);

  const wipAlrt = (Actionname: string) => {
    Alert.alert(
      `The ${Actionname} is WIP`,
      `This ${Actionname} is still in development`,
    );
  };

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
  emptyText: {
    fontSize: 13,
    color: "#8e8e93",
  },
});