import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getCollection } from "../../service/storage";
import { getTeam, MAX_TEAM_SLOTS } from "../../service/teamstorage";

const POKEMON_TYPES = [
  { name: "Fire", color: "#ff9c54" },
  { name: "Water", color: "#4d90d5" },
  { name: "Grass", color: "#63bc5d" },
  { name: "Electric", color: "#f3d23b" },
  { name: "Psychic", color: "#f97176" },
  { name: "Ghost", color: "#5269ac" },
  { name: "Dragon", color: "#0a6dc4" },
  { name: "Fairy", color: "#ec8fe6" },
];

interface PotdItem {
  id: number;
  name: string;
  imageUrl: string;
}

const getDailyPokemonId = (): number => {
  const today = new Date();
  const seed =
    today.getFullYear() * 10000 +
    (today.getMonth() + 1) * 100 +
    today.getDate();
  return (seed % 151) + 1;
};

const getArtworkUrl = (id: number): string =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export default function PokedexHomeScreen() {
  const router = useRouter();

  const dailyId = useMemo(() => getDailyPokemonId(), []);
  const [potd, setPotd] = useState<PotdItem>({
    id: dailyId,
    name: dailyId === 1 ? "bulbasaur" : `pokemon #${dailyId}`,
    imageUrl: getArtworkUrl(dailyId),
  });
  const [potdTypes, setPotdTypes] = useState<string>(
    dailyId === 1 ? "Grass / Poison" : "Kanto Entry",
  );

  const [teamCount, setTeamCount] = useState<number>(0);
  const [caughtCount, setCaughtCount] = useState<number>(0);

  // Fetch Pokémon of the Day details once per day
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadDashboardData = async () => {
        const [teamSlots, collectionList] = await Promise.all([
          getTeam(),
          getCollection(),
        ]);

        if (isActive) {
          setTeamCount(teamSlots.filter(Boolean).length);
          setCaughtCount(collectionList.length);
        }

        try {
          const res = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${dailyId}`,
          );
          if (!res.ok) return;
          const data = await res.json();

          if (isActive) {
            setPotd({
              id: data.id,
              name: data.name,
              imageUrl: getArtworkUrl(data.id),
            });
            const formattedTypes = (data.types ?? [])
              .map((entry: { type: { name: string } }) =>
                entry.type.name.replace(/^./, (c: string) => c.toUpperCase()),
              )
              .join(" / ");
            if (formattedTypes) {
              setPotdTypes(formattedTypes);
            }
          }
        } catch {
          // Keep fallback PotD data if offline
        }
      };

      loadDashboardData();
      return () => {
        isActive = false;
      };
    }, [dailyId]),
  );

  const formattedDexNumber = `#${String(potd.id).padStart(3, "0")}`;
  const displayPotdName = potd.name.replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Rotom Greeting Banner */}
      <View style={styles.rotomBanner}>
        <View style={styles.rotomTextContainer}>
          <Text style={styles.greetingTitle}>Bzz-td!</Text>
          <Text style={styles.greetingSubtitle}>
            Ready to explore, Trainer!
          </Text>
          <Text style={styles.rotomBadge}>Rotom Dex Active</Text>
        </View>
        <Image
          source={{
            uri: getArtworkUrl(479),
          }}
          style={styles.rotomImage}
          resizeMode="contain"
        />
      </View>

      {/* 2. Pokémon of the Day Card */}
      <TouchableOpacity
        style={styles.potdCard}
        activeOpacity={0.8}
        onPress={() =>
          router.push({
            pathname: "/[id]",
            params: {
              id: String(potd.id),
              name: potd.name,
              imageUrl: potd.imageUrl,
            },
          })
        }
      >
        <View style={styles.potdInfo}>
          <Text style={styles.potdTag}>Pokémon of the Day</Text>
          <Text style={styles.potdName}>
            {displayPotdName} {formattedDexNumber}
          </Text>
          <View style={styles.potdTypeBadge}>
            <Text style={styles.potdTypeText}>{potdTypes}</Text>
          </View>
        </View>
        <Image
          source={{
            uri: potd.imageUrl,
          }}
          style={styles.potdImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* 3. Explore by Type */}
      <Text style={styles.sectionTitle}>Explore by Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {POKEMON_TYPES.map((type) => (
          <TouchableOpacity
            key={type.name}
            style={[styles.typePill, { backgroundColor: type.color }]}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/pokepedia",
                params: { type: type.name.toLowerCase() },
              })
            }
          >
            <Text style={styles.typePillText}>{type.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* 4. Pokédex Quick Stats Bar */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>151</Text>
          <Text style={styles.statLabel}>Kanto Dex</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {teamCount}/{MAX_TEAM_SLOTS}
          </Text>
          <Text style={styles.statLabel}>Team Slots</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{caughtCount}</Text>
          <Text style={styles.statLabel}>Collected</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  rotomBanner: {
    flexDirection: "row",
    backgroundColor: "#ff3b30",
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ff6b6b",
    shadowColor: "#ff3b30",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  rotomTextContainer: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffffff",
  },
  greetingSubtitle: {
    fontSize: 14,
    color: "#ffebee",
    marginTop: 2,
    fontWeight: "500",
  },
  rotomBadge: {
    fontSize: 11,
    color: "#ffffff",
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 10,
    fontWeight: "700",
    overflow: "hidden",
  },
  rotomImage: {
    width: 75,
    height: 75,
  },
  potdCard: {
    flexDirection: "row",
    backgroundColor: "#e8f5e9",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#c8e6c9",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  potdInfo: {
    flex: 1,
  },
  potdTag: {
    fontSize: 11,
    color: "#2e7d32",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  potdName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1b5e20",
    marginTop: 4,
  },
  potdTypeBadge: {
    backgroundColor: "#63bc5d",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  potdTypeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },
  potdImage: {
    width: 80,
    height: 80,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1c1c1e",
    marginTop: 24,
    marginBottom: 12,
  },
  typePill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  typePillText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 0.3,
  },
  statsCard: {
    flexDirection: "row",
    backgroundColor: "#f2f2f7",
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    alignItems: "center",
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: "#e5e5ea",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1c1c1e",
  },
  statLabel: {
    fontSize: 11,
    color: "#8e8e93",
    marginTop: 2,
    fontWeight: "600",
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#d1d1d6",
  },
});
