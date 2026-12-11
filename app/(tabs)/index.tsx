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

  const handleRandomPokemon = () => {
    const randomId = Math.floor(Math.random() * 151) + 1;
    router.push({
      pathname: "/[id]",
      params: {
        id: String(randomId),
        imageUrl: getArtworkUrl(randomId),
      },
    });
  };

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

      {/* 3. Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={[styles.actionCard, styles.teamActionCard]}
          activeOpacity={0.85}
          onPress={() => router.push("/(tabs)/team")}
        >
          <Text style={styles.actionTitle}>Active Team</Text>
          <Text style={styles.actionSubtitle}>
            Manage {teamCount}/{MAX_TEAM_SLOTS} slots
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, styles.randomActionCard]}
          activeOpacity={0.85}
          onPress={handleRandomPokemon}
        >
          <Text style={styles.actionTitle}>Random Entry</Text>
          <Text style={styles.actionSubtitle}>Roll Kanto #001–#151</Text>
        </TouchableOpacity>
      </View>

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
    backgroundColor: "#f4f4f6",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#e2e2e7",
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
    color: "#6e6e73",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  potdName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1c1c1e",
    marginTop: 4,
  },
  potdTypeBadge: {
    backgroundColor: "#e5e5ea",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  potdTypeText: {
    color: "#3a3a3c",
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
  quickActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
  },
  teamActionCard: {
    backgroundColor: "#eef6ff",
    borderColor: "#bfdbfe",
  },
  randomActionCard: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1c1c1e",
  },
  actionSubtitle: {
    fontSize: 12,
    color: "#6e6e73",
    marginTop: 4,
    fontWeight: "500",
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
